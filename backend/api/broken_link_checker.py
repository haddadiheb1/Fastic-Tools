from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, HttpUrl
from typing import List, Optional
from services.link_checker_service import LinkCheckerService

router = APIRouter()

class LinkCheckRequest(BaseModel):
    url: HttpUrl
    max_depth: Optional[int] = 2
    max_links: Optional[int] = 100
    check_external: Optional[bool] = True

class BrokenLink(BaseModel):
    url: str
    status_code: int
    status_text: str
    parent_page: str
    error_message: Optional[str] = None

class LinkCheckResponse(BaseModel):
    total_links: int
    working_links: int
    broken_links: List[BrokenLink]
    checked_url: str
    scan_depth: int
    external_links_checked: bool

@router.post("/check", response_model=LinkCheckResponse)
async def check_broken_links(request: LinkCheckRequest):
    """
    Check for broken links on a website
    """
    try:
        link_checker = LinkCheckerService()
        
        result = await link_checker.check_website_links(
            url=str(request.url),
            max_depth=request.max_depth,
            max_links=request.max_links,
            check_external=request.check_external
        )
        
        return LinkCheckResponse(
            total_links=result["total_links"],
            working_links=result["working_links"],
            broken_links=[
                BrokenLink(
                    url=link["url"],
                    status_code=link["status_code"],
                    status_text=link["status_text"],
                    parent_page=link["parent_page"],
                    error_message=link.get("error_message")
                ) for link in result["broken_links"]
            ],
            checked_url=result["checked_url"],
            scan_depth=result["scan_depth"],
            external_links_checked=result["external_links_checked"]
        )
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error checking links: {str(e)}")

@router.get("/health")
async def health_check():
    """
    Health check endpoint for the broken link checker
    """
    return {"status": "healthy", "service": "broken_link_checker"}