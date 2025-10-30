// مسیر: src/types/melipayamak-api.d.ts

declare module "melipayamak-api" {
  // اینترفیس برای سرویس پیامکی که متد .sms() برمی‌گرداند
  interface MelipayamakSmsService {
    send(
      to: string | string[],
      from: string,
      text: string,
      isFlash?: boolean
    ): Promise<string | number>;
    // در صورت نیاز می‌توانید متدهای دیگر را هم در اینجا تعریف کنید
  }

  // کلاس اصلی کتابخانه را تعریف می‌کنیم
  class MelipayamakApi {
    constructor(username: string, password_or_apikey: string);

    // متد .sms() را تعریف می‌کنیم که اینترفیس بالا را برمی‌گرداند
    sms(type?: "rest" | "soap", mode?: "async" | "sync"): MelipayamakSmsService;
  }

  // کلاس را به عنوان خروجی پیش‌فرض ماژول اکسپورت می‌کنیم
  export default MelipayamakApi;
}
