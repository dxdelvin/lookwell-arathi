"""Everything the site says about the business lives here. Edit this file to change content."""
import os
from urllib.parse import quote

# Set SITE_URL once a custom domain is connected (fly secrets/env). No trailing slash.
SITE_URL = os.getenv("SITE_URL", "https://lookwell-arathi.fly.dev").rstrip("/")

WHATSAPP_NUMBER = "919773429147"


def whatsapp_link(message: str) -> str:
    return f"https://wa.me/{WHATSAPP_NUMBER}?text={quote(message)}"


SITE = {
    "name": "Lookwell Ladies Beauty Parlour & Classes",
    "short_name": "Lookwell",
    "site_url": SITE_URL,
    "owner": "Arathi Dsouza",
    "years_experience": 18,
    "phone_primary": "+91 97734 29147",
    "phone_primary_tel": "+919773429147",
    "phone_secondary": "+91 97682 41265",
    "phone_secondary_tel": "+919768241265",
    "whatsapp_number": WHATSAPP_NUMBER,
    "whatsapp_url": whatsapp_link("Hi Arathi, I'd like to book an appointment at Lookwell."),
    "whatsapp_bridal": whatsapp_link("Hi Arathi, I'd like to ask about bridal makeup. My date is: "),
    "whatsapp_classes": whatsapp_link("Hi Arathi, I'd like to know about your beauty classes."),
    "street": "AL-1/431, Ramdev Apt, Sector 16, behind Radhika Bai School",
    "locality": "Airoli, Navi Mumbai",
    "region": "Maharashtra",
    "postcode": "400708",
    "coordinates": {"lat": 19.151251, "lng": 72.9940927},
    "maps_url": "https://www.google.com/maps/search/?api=1&query=Lookwell+Ladies+Beauty+Parlour+%26+Classes+Airoli",
    "facebook": "https://www.facebook.com/lookwell.ladies.parlour/",
    "instagram": "https://www.instagram.com/lookwell_parlour/",
    # As shown on the Google listing, 31 December 2026. Update by hand.
    "rating": 4.3,
    "review_count": 61,
    "training": [
        {"name": "VLCC", "subject": "Skin and beauty therapy"},
        {"name": "Jawed Habib", "subject": "Haircutting, styling and colour"},
        {"name": "Lakmé Academy", "subject": "Makeup and bridal styling"},
        {"name": "ICAN", "subject": "Aesthetic treatments"},
    ],
    "services": [
        {
            "id": "hair",
            "title": "Hair",
            "description": "Cuts, colour and repair, from a trim to a full change. Arathi trained in hair at Jawed Habib.",
            "treatments": ["Haircut and styling", "Hair colouring", "Keratin treatment", "Hair spa", "Smoothening", "Dandruff treatment"],
        },
        {
            "id": "skin",
            "title": "Skin",
            "description": "Facials and cleanups chosen for your skin type. Arathi looks at your skin first, then recommends.",
            "treatments": ["Facial", "Cleanup", "De-tan", "Skin brightening", "Anti-ageing treatment", "Acne treatment"],
        },
        {
            "id": "waxing",
            "title": "Waxing and threading",
            "description": "Regular, Rica and chocolate wax, with options for sensitive skin. Eyebrows shaped by thread.",
            "treatments": ["Threading", "Upper lip", "Face waxing", "Full body waxing", "Rica waxing", "Chocolate waxing"],
        },
        {
            "id": "makeup",
            "title": "Makeup",
            "description": "Bridal, engagement, reception and party makeup. You can book a trial before the day.",
            "treatments": ["Bridal makeup", "Engagement look", "Reception makeup", "Party makeup", "HD makeup", "Airbrush makeup"],
        },
        {
            "id": "nails",
            "title": "Nails",
            "description": "Manicures and pedicures, gel and acrylic extensions, nail art and repairs.",
            "treatments": ["Manicure", "Pedicure", "Gel nails", "Acrylic extensions", "Nail art", "Nail repair"],
        },
        {
            "id": "aesthetic",
            "title": "Aesthetics",
            "description": "Semi-permanent brows and lips, and skin finishing treatments. Ask for a consultation first.",
            "treatments": ["Microblading", "Lip tint", "BB glow", "Carbon peel"],
        },
        {
            "id": "laser",
            "title": "Laser",
            "description": "Hair reduction and pigmentation work, done over several sessions. Ask for a consultation first.",
            "treatments": ["Laser hair reduction", "Skin rejuvenation", "Pigmentation treatment"],
        },
    ],
    # Short excerpts, kept in the reviewers' own spelling, from public reviews on the Google listing. Only add real ones.
    "reviews": [
        {"name": "Bernadette Fernandes", "text": "I travel all the way from Goregaon just to get a haircut from her."},
        {"name": "Deepali Patil", "text": "More than 8 years I am taking services from Lookwell."},
        {"name": "Nishida Kunder", "text": "Super welcoming, hygienic, and truly listens to what you want."},
        {"name": "Franklin Rodrigues", "text": "All my family members love your cut and color."},
        {"name": "Sheetal", "text": "She has done a perfect job with my hair."},
        {"name": "Cynthia Mendis", "text": "All services are available and very good."},
    ],
}
