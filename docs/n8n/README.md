# n8n publishing workflow for AffiliateFlow

`affiliateflow-publish-workflow.json` is an importable n8n workflow that receives
AffiliateFlow's publish webhook, formats the content per platform, and answers
HTTP 200 — which AffiliateFlow's scheduler logs as published. The Instagram and
WhatsApp nodes inside are **disabled placeholders** for the official Meta APIs
(see permissions below); everything else works as soon as you import it.

## Import and connect (5 minutes)

1. In n8n: **Workflows → Import from file** → select
   `affiliateflow-publish-workflow.json`.
2. Open the **AffiliateFlow webhook** node, copy its **Production URL**
   (it ends with `/webhook/affiliateflow-publish`), then **activate** the workflow.
3. In AffiliateFlow: **Settings → n8n webhook URL** → paste the Production URL → Save.
4. In AffiliateFlow, schedule approved content with the **n8n** channel. When the
   scheduler runs (Vercel Cron, "Run scheduler now", or your own scheduler calling
   `/api/cron/publish`), it POSTs the payload below to your webhook. HTTP 2xx counts
   as published; failures retry up to 3 times with backoff and every attempt is
   logged in AffiliateFlow's Automation page.

## Payload AffiliateFlow sends

```json
{
  "event": "affiliateflow.publish",
  "scheduleId": "clx…",
  "platform": "instagram | whatsapp | x | linkedin",
  "product": {
    "name": "Product name",
    "trackingUrl": "https://your-app.example/r/product-slug",
    "affiliateUrl": "https://store.example/item?tag=…&subid=…"
  },
  "content": {
    "text": "Platform variant chosen for this post",
    "captions": ["variation 1", "variation 2", "variation 3"],
    "description": "Longer product description",
    "hashtags": ["#deal", "#offer"]
  },
  "scheduledAt": "2027-01-01T09:00:00.000Z"
}
```

Notes:

- `trackingUrl` is the short AffiliateFlow link — share this one so clicks are
  measured. It redirects to `affiliateUrl` **exactly as stored**; the original
  affiliate tracking parameters are never added to, removed, or reordered.
- The **Format per platform** Code node builds the final `text`: Instagram gets
  caption + hashtags + tracking link, WhatsApp gets a clean message + link, X is
  trimmed to 280 characters, LinkedIn gets caption + description + hashtags + link.
  Edit that node to match your brand voice.

## Enabling real Instagram / WhatsApp posting (official APIs only)

The two HTTP nodes are disabled on purpose. Enable them only when you have
official Meta credentials — AffiliateFlow never uses unofficial automation,
scraping, or policy-violating methods.

- **Instagram Graph API** — requires an Instagram Business/Creator account linked
  to a Facebook Page, a Meta app, and the `instagram_content_publish` permission
  approved through Meta App Review. Publishing is two calls: create a media
  container (`POST /{ig-user-id}/media` with `image_url` + `caption`), then
  `POST /{ig-user-id}/media_publish` with the returned `creation_id`. Replace
  `REPLACE_WITH_IG_USER_ID`, `REPLACE_WITH_PUBLIC_IMAGE_URL`, and the token
  placeholder (use n8n credentials or environment variables — never hard-code
  tokens in the workflow).
- **WhatsApp Business Platform** — requires a WhatsApp Business account, an
  **approved message template** for marketing messages, **opted-in** recipients,
  and respect for the 24-hour customer-service window. Replace
  `REPLACE_WITH_WHATSAPP_PHONE_NUMBER_ID`, `REPLACE_WITH_OPTED_IN_RECIPIENT`, and
  `REPLACE_WITH_APPROVED_TEMPLATE_NAME`, and supply the token via n8n credentials.

Until those approvals exist, the workflow still proves the full automation path:
webhook received → formatted per platform → HTTP 200 → AffiliateFlow logs the
publish, and the manual queue channel remains available for copy-and-post.
