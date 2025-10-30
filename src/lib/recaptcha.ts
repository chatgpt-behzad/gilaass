// مسیر: src/lib/recaptcha.ts
"use server";

export async function verifyRecaptchaV3(token: string) {
  try {
    const secretKey = process.env.RECAPTCHA_V3_SECRET_KEY;
    const threshold = parseFloat(
      process.env.RECAPTCHA_SCORE_THRESHOLD || "0.5"
    );

    if (!secretKey) {
      console.error("RECAPTCHA_V3_SECRET_KEY is not set.");
      return {
        success: false,
        score: 0,
        message: "Server configuration error.",
      };
    }

    const response = await fetch(
      "https://www.google.com/recaptcha/api/siteverify",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: `secret=${secretKey}&response=${token}`,
      }
    );

    const data = await response.json();

    if (data.success && data.score >= threshold) {
      return { success: true, score: data.score };
    } else {
      console.warn(
        `reCAPTCHA verification failed: score=${data.score}, errors=${data[
          "error-codes"
        ]?.join(", ")}`
      );
      return {
        success: false,
        score: data.score || 0,
        message: "reCAPTCHA verification failed.",
      };
    }
  } catch (error) {
    console.error("Error verifying reCAPTCHA:", error);
    return {
      success: false,
      score: 0,
      message: "An error occurred during reCAPTCHA verification.",
    };
  }
}
