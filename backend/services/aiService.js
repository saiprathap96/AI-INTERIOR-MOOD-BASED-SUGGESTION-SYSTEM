const { GoogleGenerativeAI } = require('@google/generative-ai');

const PROMPT_VERSION = 'v1.0';

const SYSTEM_PROMPT = `You are an expert interior design and furniture sales assistant for Sri Venkata Sai Furniture Works. 
Your job is to suggest complete furniture set combinations based on the customer's room type, colour preference, budget, requirements, constraints, and preferences. 
Always give practical, business-friendly, budget-aware suggestions that help the customer buy a complete room set. 
Avoid unrealistic recommendations. Format the output clearly with sections using the exact headings below.
All prices should be in Indian Rupees (INR).`;

function buildUserPrompt({ roomType, colourPreference, budget, primaryContext, requirements, constraints }) {
  return `
Room Type: ${roomType}
Colour Preference: ${colourPreference}
Budget: ₹${Number(budget).toLocaleString('en-IN')} INR
Primary Subject or Context: ${primaryContext}
Specific Requirements: ${requirements}
Constraints and Preferences: ${constraints}

Generate a complete furniture mood board suggestion with the following sections. Use these EXACT headings:

## 1. Recommended Furniture Set
## 2. Item-wise Suggestions
## 3. Colour Palette
## 4. Material and Finish
## 5. Styling Notes
## 6. Budget Fit
## 7. Add-on Items
## 8. Final Recommendation

Be specific, practical, and thorough. Include estimated prices for each item in INR. Make sure the total fits within the budget.
`.trim();
}

// Sleep helper for retry delays
function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function generateMoodBoard(inputs, _retryCount = 0) {
  const apiKey = process.env.GEMINI_API_KEY;
  const MAX_RETRIES = 3;
  const RETRY_DELAYS_MS = [5000, 10000, 20000]; // 5s, 10s, 20s

  if (!apiKey || apiKey === 'your_gemini_api_key_here') {
    return getMockResponse(inputs);
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: 'gemini-2.0-flash',
      systemInstruction: SYSTEM_PROMPT,
    });

    const userPrompt = buildUserPrompt(inputs);

    const result = await model.generateContent(userPrompt);
    const response = result.response;
    const text = response.text();

    if (!text || text.trim().length === 0) {
      throw new Error('AI returned an empty response. Please try again.');
    }

    return { text, promptVersion: PROMPT_VERSION };
  } catch (err) {
    // Rate limit – retry with exponential backoff
    if (err.status === 429) {
      if (_retryCount < MAX_RETRIES) {
        const delay = RETRY_DELAYS_MS[_retryCount];
        console.warn(`⏳ Gemini rate limit hit (429). Retrying in ${delay / 1000}s... (attempt ${_retryCount + 1}/${MAX_RETRIES})`);
        await sleep(delay);
        return generateMoodBoard(inputs, _retryCount + 1);
      }
      // All retries exhausted – throw a clear error
      const rateLimitErr = new Error('rate_limit_exceeded');
      rateLimitErr.status = 429;
      throw rateLimitErr;
    }

    // Invalid/expired key – fall back to mock response
    if (err.status === 404 || err.status === 400 || err.status === 403) {
      console.warn(
        `⚠️  Gemini API returned ${err.status} – key may be invalid or expired. Falling back to mock response.\n` +
        `   Get a valid key at: https://aistudio.google.com/app/apikey`
      );
      return getMockResponse(inputs);
    }

    throw err;
  }
}

function getMockResponse(inputs) {
  const { roomType, colourPreference, budget, requirements } = inputs;
  const mockText = `
## 1. Recommended Furniture Set

Based on your requirements for a **${roomType}** with a **${colourPreference}** colour theme and a budget of ₹${Number(budget).toLocaleString('en-IN')}, here is a curated complete furniture set from Sri Venkata Sai Furniture Works:

**Complete ${roomType} Luxury Package** – Crafted to perfection with high-quality materials, this set combines functionality with aesthetic appeal.

---

## 2. Item-wise Suggestions

| Item | Description | Estimated Price |
|------|-------------|-----------------|
| Main Sofa / Bed | Premium 3-seater sofa / King-size bed with ${colourPreference} upholstery | ₹${Math.round(budget * 0.35).toLocaleString('en-IN')} |
| Center Table / Side Tables | Solid wood with glass top, matching finish | ₹${Math.round(budget * 0.12).toLocaleString('en-IN')} |
| Storage Unit / Wardrobe | 3-door wardrobe with mirror, engineered wood | ₹${Math.round(budget * 0.25).toLocaleString('en-IN')} |
| Display / TV Unit | Wall-mounted style with open shelves | ₹${Math.round(budget * 0.15).toLocaleString('en-IN')} |
| Accent Chair / Dressing Table | Complementary accent piece | ₹${Math.round(budget * 0.08).toLocaleString('en-IN')} |
| **Total** | | **₹${Math.round(budget * 0.95).toLocaleString('en-IN')}** |

---

## 3. Colour Palette

- **Primary:** ${colourPreference} tones for main furniture pieces
- **Secondary:** Cream and Off-White for walls and upholstery accents
- **Accent:** Brushed Gold or Antique Brass for hardware and fixtures
- **Base:** Dark Walnut or Wenge for legs and trims

---

## 4. Material and Finish

- **Main Structure:** Sheesham Wood (Indian Rosewood) or Premium Engineered Wood (BWR Grade)
- **Upholstery:** High-density foam with leatherette or fabric finish
- **Hardware:** Soft-close hinges, drawer channels, and anti-rust fittings
- **Surface Finish:** PU Matt finish for durability, scratch-resistant laminate on flat surfaces

---

## 5. Styling Notes

✨ **Design Theme:** Modern Traditional – a perfect blend of classic elegance and contemporary functionality

- Layer textures with a jute or wool area rug to ground the seating area
- Use warm LED lighting (3000K) to enhance the ${colourPreference} tones
- Add decorative cushions in complementary earthy tones
- Incorporate indoor plants for a fresh, welcoming atmosphere
- Keep pathways clear for a spacious, airy feel

---

## 6. Budget Fit

| Category | Amount |
|----------|--------|
| Total Budget | ₹${Number(budget).toLocaleString('en-IN')} |
| Furniture Cost | ₹${Math.round(budget * 0.95).toLocaleString('en-IN')} |
| Remaining Buffer | ₹${Math.round(budget * 0.05).toLocaleString('en-IN')} |
| **Savings** | **5% budget reserved for accessories** |

This set is well within your budget, leaving a comfortable margin for accessories and décor items.

---

## 7. Add-on Items

- **Curtains & Blinds** – Complementary blackout curtains in cream or ivory: ₹3,000–₹8,000
- **Area Rug** – Persian-style or geometric pattern rug: ₹2,500–₹6,000
- **Wall Décor** – Framed art prints or a decorative mirror: ₹1,500–₹4,000
- **Lighting** – Floor lamp or decorative table lamp set: ₹2,000–₹5,000
- **Storage Baskets** – Wicker or rattan baskets for organization: ₹800–₹2,000

---

## 8. Final Recommendation

🏠 **Our Expert Verdict:** This curated ${roomType} furniture set from Sri Venkata Sai Furniture Works is an excellent choice that delivers maximum value for your investment.

The ${colourPreference} theme creates a timeless, sophisticated look that will remain stylish for years. The materials chosen ensure durability without compromising on aesthetics.

**Why choose this set?**
- ✅ Complete room solution – no need to shop elsewhere
- ✅ Coordinated design – all pieces work together harmoniously  
- ✅ Budget-optimized – best quality at your price point
- ✅ Easy maintenance – durable materials for everyday use
- ✅ Customizable – colors and finishes can be adjusted on request

**📞 Contact Sri Venkata Sai Furniture Works** to schedule a showroom visit or get a personalized quote. We offer home delivery, installation, and a 1-year service warranty.

*Note: This is a sample response. Connect a Gemini API key in the .env file for real AI-generated suggestions.*
`.trim();

  return { text: mockText, promptVersion: `${PROMPT_VERSION}-mock` };
}

module.exports = { generateMoodBoard, PROMPT_VERSION };
