import asyncio
import aiohttp
import re
from urllib.parse import urljoin, urlparse, urlunparse
from typing import List, Dict, Set, Optional
from bs4 import BeautifulSoup
import logging

logger = logging.getLogger(__name__)

class LinkCheckerService:
    def __init__(self):
        self.session = None
        self.checked_links: Set[str] = set()
        self.broken_links: List[Dict] = []
        self.working_links: int = 0
        self.base_domain = ""
        
    async def __aenter__(self):
        self.session = aiohttp.ClientSession(
            timeout=aiohttp.ClientTimeout(total=30),
            headers={
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
            }
        )
        return self
        
    async def __aexit__(self, exc_type, exc_val, exc_tb):
        if self.session:
            await self.session.close()
    
    def _normalize_url(self, url: str, base_url: str) -> str:
        """Normalize and resolve relative URLs"""
        if not url:
            return ""
            
        # Remove fragments
        url = url.split('#')[0]
        
        # Handle relative URLs
        if url.startswith('//'):
            parsed_base = urlparse(base_url)
            return f"{parsed_base.scheme}:{url}"
        elif url.startswith('/'):
            parsed_base = urlparse(base_url)
            return f"{parsed_base.scheme}://{parsed_base.netloc}{url}"
        elif not url.startswith(('http://', 'https://')):
            return urljoin(base_url, url)
        
        return url
    
    def _is_same_domain(self, url: str) -> bool:
        """Check if URL belongs to the same domain"""
        try:
            parsed = urlparse(url)
            return parsed.netloc == self.base_domain
        except:
            return False
    
    def _extract_links_from_html(self, html: str, base_url: str) -> List[str]:
        """Extract all links from HTML content"""
        try:
            soup = BeautifulSoup(html, 'html.parser')
            links = []
            
            # Extract href links
            for tag in soup.find_all(['a', 'link'], href=True):
                href = tag.get('href')
                if href:
                    normalized_url = self._normalize_url(href, base_url)
                    if normalized_url and normalized_url not in links:
                        links.append(normalized_url)
            
            # Extract src links (images, scripts, etc.)
            for tag in soup.find_all(['img', 'script'], src=True):
                src = tag.get('src')
                if src:
                    normalized_url = self._normalize_url(src, base_url)
                    if normalized_url and normalized_url not in links:
                        links.append(normalized_url)
            
            return links
        except Exception as e:
            logger.error(f"Error extracting links from HTML: {e}")
            return []
    
    async def _check_single_link(self, url: str, parent_page: str, semaphore: asyncio.Semaphore) -> Optional[Dict]:
        """Check a single link for broken status"""
        async with semaphore:
            if url in self.checked_links:
                return None
                
            self.checked_links.add(url)
            
            try:
                async with self.session.head(url, allow_redirects=True) as response:
                    if response.status >= 400:
                        return {
                            "url": url,
                            "status_code": response.status,
                            "status_text": response.reason or "Unknown Error",
                            "parent_page": parent_page,
                            "error_message": None
                        }
                    else:
                        self.working_links += 1
                        return None
                        
            except asyncio.TimeoutError:
                return {
                    "url": url,
                    "status_code": 408,
                    "status_text": "Request Timeout",
                    "parent_page": parent_page,
                    "error_message": "Request timed out"
                }
            except aiohttp.ClientError as e:
                return {
                    "url": url,
                    "status_code": 0,
                    "status_text": "Connection Error",
                    "parent_page": parent_page,
                    "error_message": str(e)
                }
            except Exception as e:
                return {
                    "url": url,
                    "status_code": 0,
                    "status_text": "Unknown Error",
                    "parent_page": parent_page,
                    "error_message": str(e)
                }
    
    async def _crawl_page(self, url: str, depth: int, max_depth: int, max_links: int, check_external: bool, semaphore: asyncio.Semaphore) -> List[str]:
        """Crawl a single page and extract links"""
        if depth > max_depth or len(self.checked_links) >= max_links:
            return []
            
        try:
            async with self.session.get(url) as response:
                if response.status >= 400:
                    self.broken_links.append({
                        "url": url,
                        "status_code": response.status,
                        "status_text": response.reason or "Unknown Error",
                        "parent_page": url,
                        "error_message": None
                    })
                    return []
                
                if response.content_type and 'text/html' in response.content_type:
                    html = await response.text()
                    links = self._extract_links_from_html(html, url)
                    
                    # Filter links based on domain and external link settings
                    filtered_links = []
                    for link in links:
                        if len(filtered_links) >= max_links:
                            break
                            
                        if check_external or self._is_same_domain(link):
                            filtered_links.append(link)
                    
                    return filtered_links
                    
        except Exception as e:
            logger.error(f"Error crawling page {url}: {e}")
            self.broken_links.append({
                "url": url,
                "status_code": 0,
                "status_text": "Crawl Error",
                "parent_page": url,
                "error_message": str(e)
            })
        
        return []
    
    async def check_website_links(self, url: str, max_depth: int = 2, max_links: int = 100, check_external: bool = True) -> Dict:
        """
        Main method to check all links on a website
        """
        # Reset state
        self.checked_links.clear()
        self.broken_links.clear()
        self.working_links = 0
        
        # Set base domain
        parsed_url = urlparse(url)
        self.base_domain = parsed_url.netloc
        
        # Create semaphore to limit concurrent requests
        semaphore = asyncio.Semaphore(10)  # Limit to 10 concurrent requests
        
        async with self:
            # Start with the main URL
            pages_to_crawl = [(url, 0)]  # (url, depth)
            all_links = set()
            
            # Crawl pages and collect links
            while pages_to_crawl and len(all_links) < max_links:
                current_url, depth = pages_to_crawl.pop(0)
                
                if current_url in self.checked_links:
                    continue
                
                links = await self._crawl_page(current_url, depth, max_depth, max_links, check_external, semaphore)
                
                for link in links:
                    if link not in all_links and len(all_links) < max_links:
                        all_links.add(link)
                        
                        # Add internal pages for further crawling
                        if depth < max_depth and self._is_same_domain(link):
                            pages_to_crawl.append((link, depth + 1))
            
            # Check all collected links
            tasks = []
            for link in all_links:
                if len(tasks) >= max_links:
                    break
                task = self._check_single_link(link, url, semaphore)
                tasks.append(task)
            
            # Execute all link checks concurrently
            results = await asyncio.gather(*tasks, return_exceptions=True)
            
            # Process results
            for result in results:
                if isinstance(result, dict) and result is not None:
                    self.broken_links.append(result)
        
        return {
            "total_links": len(self.checked_links),
            "working_links": self.working_links,
            "broken_links": self.broken_links,
            "checked_url": url,
            "scan_depth": max_depth,
            "external_links_checked": check_external
        }