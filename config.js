// Example demo data for the static build (copied from demo/client-config.json and
// demo/sample_lapsed_clients.csv). To rebrand for a client, edit the values below.
window.DEMO_CONFIG = {
  "_note": "EXAMPLE DEMO DATA. Lakeside Glow Med Spa is a fictional clinic. Swap these values for a real client using handoff/client-config.template.json.",
  "clinic_name": "Lakeside Glow Med Spa",
  "clinic_short_name": "Lakeside Glow",
  "town": "Cornelius, NC (example)",
  "address": "123 Example Way, Cornelius, NC (example address)",
  "phone": "(704) 555-0100",
  "booking_url": "https://example.com/book/lakeside-glow",
  "owner_name": "Dana",
  "signoff": "Dana & the Lakeside Glow team",
  "avg_visit_value": 450,
  "pilot_fee": 1000,
  "min_days_since_visit": 120,
  "typical_response_label": "4+ hrs",
  "tone_notes": "Warm, calm, and personal, like a friendly front-desk lead who knows clients by name. Short text-message style. No hype, no pressure, no emojis overload (one at most). Never give medical advice or promise results.",
  "opt_out_text": "Reply STOP to opt out.",
  "hours": {
    "monday": "9am–6pm",
    "tuesday": "9am–6pm",
    "wednesday": "9am–6pm",
    "thursday": "10am–7pm",
    "friday": "9am–5pm",
    "saturday": "9am–2pm",
    "sunday": "Closed"
  },
  "faqs": [
    {
      "id": "botox",
      "question": "How much is Botox?",
      "keywords": [
        "botox",
        "dysport",
        "xeomin",
        "tox",
        "wrinkle",
        "wrinkles",
        "forehead",
        "crow's feet",
        "frown lines",
        "neurotoxin",
        "units",
        "unit"
      ],
      "answer": "Botox is $12/unit, and most first visits land around 20–40 units depending on the area. Your injector will confirm an exact number before anything starts."
    },
    {
      "id": "lip_filler",
      "question": "Do you offer lip filler consults for first-timers?",
      "keywords": [
        "lip",
        "lips",
        "filler",
        "fillers",
        "juvederm",
        "restylane",
        "plump",
        "consult",
        "consults",
        "consultation",
        "first-timer",
        "first-timers"
      ],
      "answer": "Yes, and we love first-timers! Lip filler consults are complimentary: you'll sit down with our nurse injector, talk through the look you want, and there's zero pressure to book a treatment that day. Lip filler starts at $650/syringe."
    },
    {
      "id": "hydrafacial",
      "question": "What is a Hydrafacial?",
      "keywords": [
        "hydrafacial",
        "hydra",
        "facial",
        "facials",
        "glow",
        "pores",
        "extractions"
      ],
      "answer": "Our Signature Hydrafacial is $199. It takes about 45 minutes, with no downtime, so you can head right back to your day."
    },
    {
      "id": "microneedling",
      "question": "Do you do microneedling?",
      "keywords": [
        "microneedling",
        "needling",
        "scars",
        "scarring",
        "texture",
        "collagen"
      ],
      "answer": "We do! Microneedling is $350 per session, and most clients plan a short series. We'll map out what makes sense for you at a quick consult."
    },
    {
      "id": "hours",
      "question": "What are your hours?",
      "keywords": [
        "hours",
        "open",
        "close",
        "closed",
        "weekend",
        "weekends",
        "holiday"
      ],
      "answer": "We're open Mon–Wed 9am–6pm, Thu 10am–7pm, Fri 9am–5pm, and Sat 9am–2pm (closed Sundays)."
    },
    {
      "id": "location",
      "question": "Where are you located?",
      "keywords": [
        "where",
        "located",
        "location",
        "address",
        "parking",
        "directions"
      ],
      "answer": "We're at 123 Example Way in Cornelius (example address), with free parking right out front."
    },
    {
      "id": "membership",
      "question": "Do you have memberships or specials?",
      "keywords": [
        "membership",
        "member",
        "specials",
        "special",
        "deal",
        "deals",
        "discount",
        "financing",
        "payment",
        "promo"
      ],
      "answer": "Our Glow Club membership is $99/month and includes a monthly facial credit plus member pricing on injectables. We also offer financing for larger treatments."
    },
    {
      "id": "downtime",
      "question": "Is there downtime?",
      "keywords": [
        "downtime",
        "bruise",
        "bruising",
        "swelling",
        "hurt",
        "pain",
        "painful",
        "recovery"
      ],
      "answer": "Most of our treatments have little to no downtime. Your provider will walk you through exactly what to expect for your treatment at your visit."
    },
    {
      "id": "cancellation",
      "question": "What's your cancellation policy?",
      "keywords": [
        "cancel",
        "cancellation",
        "reschedule",
        "deposit",
        "late"
      ],
      "answer": "We just ask for 24 hours' notice to cancel or reschedule, and you can do it right from your booking confirmation."
    }
  ],
  "reactivation_templates": {
    "Botox": "Hi {first_name}! It's {owner_name} at {clinic_short}. It's been about {months} months since your last Botox visit, which is right around when a lot of our clients like to come in for a refresh. Want to grab a time? {booking_url} {opt_out}",
    "Hydrafacial": "Hi {first_name}! {owner_name} from {clinic_short} here. It's been about {months} months since your last Hydrafacial, and we'd love to see you again. Here's our calendar if you want to book your next one: {booking_url} {opt_out}",
    "Lip Filler": "Hi {first_name}! It's {owner_name} at {clinic_short}. It's been about {months} months since your lip filler appointment, so I wanted to check in. If you'd like a touch-up consult, it's complimentary: {booking_url} {opt_out}",
    "Microneedling": "Hi {first_name}! {owner_name} from {clinic_short} here. It's been about {months} months since your last microneedling session. If you're thinking about your next one, you can book here: {booking_url} {opt_out}",
    "default": "Hi {first_name}! It's {owner_name} at {clinic_short}. It's been a few months since your last {service} visit and we'd love to see you again. Book anytime here: {booking_url} {opt_out}"
  },
  "inquiry_presets": [
    {
      "name": "Ashley (example)",
      "contact": "(704) 555-0188",
      "question": "How much is Botox and do you have anything Thursday afternoon?"
    },
    {
      "name": "Brooke (example)",
      "contact": "brooke.example@example.com",
      "question": "Do you offer lip filler consults for first-timers?"
    },
    {
      "name": "Taylor (example)",
      "contact": "(704) 555-0174",
      "question": "Are you open Saturdays?"
    }
  ]
};

window.DEMO_CLIENTS = [
  {
    "First Name": "Maya",
    "Contact": "(704) 555-0101",
    "Last Visit Date": "2026-08-10",
    "Service Type": "Botox",
    "Opted In": "Yes"
  },
  {
    "First Name": "Jordan",
    "Contact": "jordan.example@example.com",
    "Last Visit Date": "2026-07-22",
    "Service Type": "Hydrafacial",
    "Opted In": "Yes"
  },
  {
    "First Name": "Priya",
    "Contact": "(704) 555-0103",
    "Last Visit Date": "2026-05-30",
    "Service Type": "Lip Filler",
    "Opted In": "Yes"
  },
  {
    "First Name": "Casey",
    "Contact": "casey.example@example.com",
    "Last Visit Date": "2026-06-18",
    "Service Type": "Microneedling",
    "Opted In": "Yes"
  },
  {
    "First Name": "Lauren",
    "Contact": "(704) 555-0105",
    "Last Visit Date": "2026-08-05",
    "Service Type": "Botox",
    "Opted In": "Yes"
  }
];
