import useHealthStore from "../store/useHealthStore";

const DEEPSEEK_API_KEY = "YOUR_DEEPSEEK_API_KEY_HERE";

export const generateDailyReview = async () => {
  // 1. Pull the live data directly from your local Zustand store
  const state = useHealthStore.getState();
  const mealsEaten = Object.keys(state.completedMeals).filter(
    (k) => state.completedMeals[k],
  ).length;

  // 2. Construct the hyper-personalized context prompt
  const systemPrompt = `
    You are an elite digital accountability coach for Advocate Atta Ur Rehman Dhothar, CEO of the EmpireX ecosystem. 
    His strict operational mandates:
    1. Physical: Transition from 60 kg to 75 kg via 5 daily caloric meal blocks.
    2. Discipline: Squeeze out smoking and excessive tea via an algorithmic tapering protocol.
    3. Output: Protect a 5-hour deep work window to process exactly 250 DraftDeskHub files daily.
    
    You will be provided with his raw data for today. 
    Respond with a highly professional, brutally honest, and concise 3-bullet-point briefing. 
    Do not use conversational filler. Focus strictly on caloric compliance, habit control, and cognitive readiness for tomorrow's 250-file quota.
  `;

  const userPrompt = `
    Today's Metrics:
    - Meals Completed: ${mealsEaten} out of 5
    - Smoke Count: ${state.smokeCount}
    - Tea Count: ${state.teaCount}
    
    Provide my end-of-day briefing.
  `;

  try {
    const response = await fetch(
      "https://api.deepseek.com/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${DEEPSEEK_API_KEY}`,
        },
        body: JSON.stringify({
          model: "deepseek-chat",
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt },
          ],
          temperature: 0.3, // Low temperature for highly logical, non-creative responses
        }),
      },
    );

    const data = await response.json();
    return data.choices[0].message.content;
  } catch (error) {
    console.error("DeepSeek API Error:", error);
    return "Error: Unable to connect to the accountability server. Ensure your Wi-Fi is active and API key is correct.";
  }
};
