// مسیر: emails/WelcomeEmail.tsx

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

interface WelcomeEmailProps {
  name: string;
}

const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "https://gilaass.ir";

export const WelcomeEmail = ({ name }: WelcomeEmailProps) => (
  <Html dir="rtl" lang="fa">
    <Head />
    <Preview>به گیلاس خوش آمدید!</Preview>
    <Body style={main}>
      <Container style={container}>
        <Img
          src={`${baseUrl}/logo-gilas.png`}
          width="48"
          height="48"
          alt="گیلاس"
          style={logo}
        />
        <Heading style={h1}>به گیلاس خوش آمدید، {name}!</Heading>
        <Text style={text}>
          از اینکه به خانواده بزرگ گیلاس پیوستید بسیار خوشحالیم. ما اینجا هستیم
          تا به شما کمک کنیم بهترین محصولات را از نزدیک‌ترین فروشگاه‌ها پیدا
          کنید.
        </Text>
        <Link href={baseUrl} target="_blank" style={button}>
          شروع جستجو در گیلاس
        </Link>
        <Text style={footer}>
          گیلاس | از نزدیک‌ترین‌ها بخر، بهترین‌ها رو ببر
        </Text>
      </Container>
    </Body>
  </Html>
);

export default WelcomeEmail;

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
  fontSize: "32px",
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
  backgroundColor: "#e00707",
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
