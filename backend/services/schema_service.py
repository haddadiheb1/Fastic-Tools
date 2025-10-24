from typing import Dict, Any, Optional
import json

class SchemaMarkupService:
    """Service for generating various types of schema markup"""
    
    @staticmethod
    def generate_organization_schema(
        name: str,
        url: str,
        logo: Optional[str] = None,
        description: Optional[str] = None,
        contact_type: Optional[str] = None,
        telephone: Optional[str] = None,
        email: Optional[str] = None
    ) -> Dict[str, Any]:
        """Generate Organization schema markup"""
        schema = {
            "@context": "https://schema.org",
            "@type": "Organization",
            "name": name,
            "url": url
        }
        
        if logo:
            schema["logo"] = logo
        if description:
            schema["description"] = description
        if contact_type and (telephone or email):
            contact_point = {
                "@type": "ContactPoint",
                "contactType": contact_type
            }
            if telephone:
                contact_point["telephone"] = telephone
            if email:
                contact_point["email"] = email
            schema["contactPoint"] = contact_point
            
        return schema
    
    @staticmethod
    def generate_article_schema(
        headline: str,
        author: str,
        date_published: str,
        date_modified: Optional[str] = None,
        description: Optional[str] = None,
        image: Optional[str] = None,
        publisher_name: Optional[str] = None,
        publisher_logo: Optional[str] = None
    ) -> Dict[str, Any]:
        """Generate Article schema markup"""
        schema = {
            "@context": "https://schema.org",
            "@type": "Article",
            "headline": headline,
            "author": {
                "@type": "Person",
                "name": author
            },
            "datePublished": date_published
        }
        
        if date_modified:
            schema["dateModified"] = date_modified
        if description:
            schema["description"] = description
        if image:
            schema["image"] = image
        if publisher_name:
            publisher = {
                "@type": "Organization",
                "name": publisher_name
            }
            if publisher_logo:
                publisher["logo"] = {
                    "@type": "ImageObject",
                    "url": publisher_logo
                }
            schema["publisher"] = publisher
            
        return schema
    
    @staticmethod
    def generate_local_business_schema(
        name: str,
        address: Dict[str, str],
        telephone: str,
        url: Optional[str] = None,
        opening_hours: Optional[str] = None,
        price_range: Optional[str] = None
    ) -> Dict[str, Any]:
        """Generate LocalBusiness schema markup"""
        schema = {
            "@context": "https://schema.org",
            "@type": "LocalBusiness",
            "name": name,
            "address": {
                "@type": "PostalAddress",
                "streetAddress": address.get("street", ""),
                "addressLocality": address.get("city", ""),
                "addressRegion": address.get("state", ""),
                "postalCode": address.get("zip", ""),
                "addressCountry": address.get("country", "")
            },
            "telephone": telephone
        }
        
        if url:
            schema["url"] = url
        if opening_hours:
            schema["openingHours"] = opening_hours
        if price_range:
            schema["priceRange"] = price_range
            
        return schema
    
    @staticmethod
    def generate_product_schema(
        name: str,
        description: str,
        brand: str,
        price: str,
        currency: str,
        availability: str = "InStock",
        image: Optional[str] = None,
        rating_value: Optional[float] = None,
        review_count: Optional[int] = None
    ) -> Dict[str, Any]:
        """Generate Product schema markup"""
        schema = {
            "@context": "https://schema.org",
            "@type": "Product",
            "name": name,
            "description": description,
            "brand": {
                "@type": "Brand",
                "name": brand
            },
            "offers": {
                "@type": "Offer",
                "price": price,
                "priceCurrency": currency,
                "availability": f"https://schema.org/{availability}"
            }
        }
        
        if image:
            schema["image"] = image
        if rating_value and review_count:
            schema["aggregateRating"] = {
                "@type": "AggregateRating",
                "ratingValue": rating_value,
                "reviewCount": review_count
            }
            
        return schema
    
    @staticmethod
    def format_schema_markup(schema: Dict[str, Any]) -> str:
        """Format schema markup as JSON-LD for HTML insertion"""
        return json.dumps(schema, indent=2, ensure_ascii=False)