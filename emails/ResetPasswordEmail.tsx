// مسیر: emails/ResetPasswordEmail.tsx

import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Img,
  Link,
  Preview,
  Text,
} from "@react-email/components";
import * as React from "react";

interface ResetPasswordEmailProps {
  name: string;
  resetLink: string;
}

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://gilaass.ir";

export const ResetPasswordEmail = ({
  name,
  resetLink,
}: ResetPasswordEmailProps) => (
  <Html dir="rtl" lang="fa">
    <Head />
    <Preview>بازنشانی رمز عبور حساب کاربری گیلاس</Preview>
    <Body style={main}>
      <Container style={container}>
        <Img
          src={`${baseUrl}/logo-gilas.png`}
          width="48"
          height="48"
          alt="گیلاس"
          style={logo}
        />
        <Heading style={h1}>سلام {name}، درخواست بازنشانی رمز عبور</Heading>
        <Text style={text}>
          ما درخواستی برای بازنشانی رمز عبور حساب کاربری شما دریافت کرده‌ایم.
          برای ادامه، لطفاً روی دکمه زیر کلیک کنید. این لینک تا ۱ ساعت دیگر
          معتبر است:
        </Text>
        <Link href={resetLink} target="_blank" style={button}>
          بازنشانی رمز عبور
        </Link>
        <Text style={footer}>
          اگر شما این درخواست را نداده‌اید، می‌توانید این ایمیل را نادیده
          بگیرید.
        </Text>
      </Container>
    </Body>
  </Html>
);

export default ResetPasswordEmail;

// استایل‌ها (مشابه ایمیل تایید)
const main = {
  backgroundColor: "#f6f9fc",
  padding: "10px 0",
  fontFamily: "Tahoma, Arial, sans-serif",
};

const container = {
  backgroundColor: "#ffffff",
  border: "1px solid #f0f0f0",
  padding: "45px",
  margin: "0 auto",
  width: "600px",
  maxWidth: "100%",
};

const logo = {
  margin: "0 auto",
};

const h1 = {
  color: "#1d1c1d",
  fontSize: "28px",
  fontWeight: "700",
  margin: "30px 0",
  padding: "0",
  textAlign: "center" as const,
};

const text = {
  color: "#333",
  fontSize: "16px",
  lineHeight: "26px",
  textAlign: "center" as const,
};

const button = {
  backgroundColor: "#007bff", // رنگ آبی برای این عمل
  borderRadius: "4px",
  color: "#fff",
  fontSize: "15px",
  textDecoration: "none",
  textAlign: "center" as const,
  display: "block",
  width: "210px",
  padding: "14px 7px",
  margin: "30px auto",
};

const footer = {
  color: "#8898aa",
  fontSize: "12px",
  lineHeight: "16px",
  textAlign: "center" as const,
};
