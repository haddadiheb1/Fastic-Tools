from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from typing import Optional, Dict, Any
from services.schema_service import SchemaMarkupService

router = APIRouter()

# Pydantic models for request validation
class OrganizationSchemaRequest(BaseModel):
    name: str = Field(..., description="Organization name")
    url: str = Field(..., description="Organization website URL")
    logo: Optional[str] = Field(None, description="Logo URL")
    description: Optional[str] = Field(None, description="Organization description")
    contact_type: Optional[str] = Field(None, description="Contact type (e.g., customer service)")
    telephone: Optional[str] = Field(None, description="Phone number")
    email: Optional[str] = Field(None, description="Email address")

class ArticleSchemaRequest(BaseModel):
    headline: str = Field(..., description="Article headline")
    author: str = Field(..., description="Author name")
    date_published: str = Field(..., description="Publication date (ISO format)")
    date_modified: Optional[str] = Field(None, description="Last modified date (ISO format)")
    description: Optional[str] = Field(None, description="Article description")
    image: Optional[str] = Field(None, description="Article image URL")
    publisher_name: Optional[str] = Field(None, description="Publisher name")
    publisher_logo: Optional[str] = Field(None, description="Publisher logo URL")

class AddressModel(BaseModel):
    street: str
    city: str
    state: str
    zip: str
    country: str

class LocalBusinessSchemaRequest(BaseModel):
    name: str = Field(..., description="Business name")
    address: AddressModel = Field(..., description="Business address")
    telephone: str = Field(..., description="Business phone number")
    url: Optional[str] = Field(None, description="Business website URL")
    opening_hours: Optional[str] = Field(None, description="Opening hours")
    price_range: Optional[str] = Field(None, description="Price range (e.g., $$)")

class ProductSchemaRequest(BaseModel):
    name: str = Field(..., description="Product name")
    description: str = Field(..., description="Product description")
    brand: str = Field(..., description="Brand name")
    price: str = Field(..., description="Product price")
    currency: str = Field(..., description="Currency code (e.g., USD)")
    availability: str = Field("InStock", description="Product availability")
    image: Optional[str] = Field(None, description="Product image URL")
    rating_value: Optional[float] = Field(None, description="Average rating")
    review_count: Optional[int] = Field(None, description="Number of reviews")

class SchemaResponse(BaseModel):
    schema_type: str
    json_ld: str
    html_script: str

@router.post("/schema/organization", response_model=SchemaResponse)
async def generate_organization_schema(request: OrganizationSchemaRequest):
    """Generate Organization schema markup"""
    try:
        schema = SchemaMarkupService.generate_organization_schema(
            name=request.name,
            url=request.url,
            logo=request.logo,
            description=request.description,
            contact_type=request.contact_type,
            telephone=request.telephone,
            email=request.email
        )
        
        json_ld = SchemaMarkupService.format_schema_markup(schema)
        html_script = f'<script type="application/ld+json">\n{json_ld}\n</script>'
        
        return SchemaResponse(
            schema_type="Organization",
            json_ld=json_ld,
            html_script=html_script
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating schema: {str(e)}")

@router.post("/schema/article", response_model=SchemaResponse)
async def generate_article_schema(request: ArticleSchemaRequest):
    """Generate Article schema markup"""
    try:
        schema = SchemaMarkupService.generate_article_schema(
            headline=request.headline,
            author=request.author,
            date_published=request.date_published,
            date_modified=request.date_modified,
            description=request.description,
            image=request.image,
            publisher_name=request.publisher_name,
            publisher_logo=request.publisher_logo
        )
        
        json_ld = SchemaMarkupService.format_schema_markup(schema)
        html_script = f'<script type="application/ld+json">\n{json_ld}\n</script>'
        
        return SchemaResponse(
            schema_type="Article",
            json_ld=json_ld,
            html_script=html_script
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating schema: {str(e)}")

@router.post("/schema/local-business", response_model=SchemaResponse)
async def generate_local_business_schema(request: LocalBusinessSchemaRequest):
    """Generate LocalBusiness schema markup"""
    try:
        schema = SchemaMarkupService.generate_local_business_schema(
            name=request.name,
            address=request.address.dict(),
            telephone=request.telephone,
            url=request.url,
            opening_hours=request.opening_hours,
            price_range=request.price_range
        )
        
        json_ld = SchemaMarkupService.format_schema_markup(schema)
        html_script = f'<script type="application/ld+json">\n{json_ld}\n</script>'
        
        return SchemaResponse(
            schema_type="LocalBusiness",
            json_ld=json_ld,
            html_script=html_script
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating schema: {str(e)}")

@router.post("/schema/product", response_model=SchemaResponse)
async def generate_product_schema(request: ProductSchemaRequest):
    """Generate Product schema markup"""
    try:
        schema = SchemaMarkupService.generate_product_schema(
            name=request.name,
            description=request.description,
            brand=request.brand,
            price=request.price,
            currency=request.currency,
            availability=request.availability,
            image=request.image,
            rating_value=request.rating_value,
            review_count=request.review_count
        )
        
        json_ld = SchemaMarkupService.format_schema_markup(schema)
        html_script = f'<script type="application/ld+json">\n{json_ld}\n</script>'
        
        return SchemaResponse(
            schema_type="Product",
            json_ld=json_ld,
            html_script=html_script
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error generating schema: {str(e)}")

@router.get("/schema/types")
async def get_schema_types():
    """Get available schema types"""
    return {
        "schema_types": [
            {
                "type": "Organization",
                "description": "Schema for organizations and businesses",
                "endpoint": "/schema/organization"
            },
            {
                "type": "Article",
                "description": "Schema for articles and blog posts",
                "endpoint": "/schema/article"
            },
            {
                "type": "LocalBusiness",
                "description": "Schema for local businesses",
                "endpoint": "/schema/local-business"
            },
            {
                "type": "Product",
                "description": "Schema for products and services",
                "endpoint": "/schema/product"
            }
        ]
    }