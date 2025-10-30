// مسیر: emails/VerifyEmail.tsx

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

interface VerifyEmailProps {
  name: string;
  verificationLink: string;
}

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://gilaass.ir";

export const VerifyEmail = ({ name, verificationLink }: VerifyEmailProps) => (
  <Html dir="rtl" lang="fa">
    <Head />
    <Preview>حساب کاربری خود در گیلاس را فعال کنید</Preview>
    <Body style={main}>
      <Container style={container}>
        <Img
          src={`${baseUrl}/logo-gilas.png`}
          width="48"
          height="48"
          alt="گیلاس"
          style={logo}
        />
        <Heading style={h1}>سلام {name}، فقط یک قدم دیگر باقیست!</Heading>
        <Text style={text}>
          از اینکه به گیلاس پیوستید متشکریم. لطفاً برای فعال‌سازی حساب کاربری
          خود و تکمیل ثبت‌نام، روی دکمه زیر کلیک کنید:
        </Text>
        <Link href={verificationLink} target="_blank" style={button}>
          تایید و فعال‌سازی حساب
        </Link>
        <Text style={footer}>
          اگر شما این درخواست را نداده‌اید، می‌توانید این ایمیل را نادیده
          بگیرید.
        </Text>
      </Container>
    </Body>
  </Html>
);

export default VerifyEmail;

// استایل‌های ایمیل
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
  backgroundColor: "#28a745", // رنگ سبز برای تایید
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
