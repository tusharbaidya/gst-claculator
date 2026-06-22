# GST Invoice Calculator & Generator

A free, browser-based GST Invoice tool for Indian freelancers and small businesses.

**Features:**
- Add unlimited line items with individual GST rates (0%, 5%, 12%, 18%, 28%)
- Auto-detects CGST+SGST (same state) vs IGST (inter-state) based on seller/buyer states
- Full GST breakdown per rate slab
- Amount in words (Indian number system)
- Print to PDF via browser
- Zero backend — works entirely in the browser
- 100% free, no signup

## Stack
- React 18 + Vite
- Deployed on Vercel (free Hobby plan)

## Setup

```bash
npm install
npm run dev
```

## Deploy to Vercel

1. Push this repo to GitHub (public)
2. Go to [vercel.com](https://vercel.com) → New Project → Import from GitHub
3. Framework: Vite (auto-detected)
4. Deploy — done!

## Requirements met
- [x] Tool works and gives correct GST output
- [x] "Built for Digital Heroes" button linking to https://digitalheroesco.com
- [x] Name and email visible on page
- [x] Deployed on Vercel free plan
- [x] Public GitHub repo
- [x] ₹0 spent
