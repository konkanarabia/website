import React from "react";

interface IconProps {
  className?: string;
  size?: number;
}

export function FacebookIcon({ className = "w-5 h-5", size }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={`shrink-0 inline-block ${className}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Facebook"
    >
      <rect width="24" height="24" rx="5.5" fill="#1877F2" />
      <path
        d="M15.5 12.5l.42-2.75h-2.64v-1.78c0-.75.37-1.49 1.55-1.49h1.2V4.14c-.7-.1-1.41-.15-2.13-.15-2.17 0-3.59 1.32-3.59 3.7v2.06H7.88v2.75h2.43V20h3.01v-7.5h2.18z"
        fill="white"
      />
    </svg>
  );
}

export function InstagramIcon({ className = "w-5 h-5", size }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={`shrink-0 inline-block ${className}`}
      style={{
        background:
          "linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)",
        borderRadius: "23%",
      }}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Instagram"
    >
      <rect x="5.25" y="5.25" width="13.5" height="13.5" rx="3.8" stroke="white" strokeWidth="1.6" fill="none" />
      <circle cx="12" cy="12" r="3.4" stroke="white" strokeWidth="1.6" fill="none" />
      <circle cx="15.8" cy="8.2" r="1" fill="white" />
    </svg>
  );
}

export function YoutubeIcon({ className = "w-5 h-5", size }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={`shrink-0 inline-block ${className}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="YouTube"
    >
      <rect width="24" height="24" rx="5.5" fill="#FF0000" />
      <path d="M9.75 7.5l6.5 4.5-6.5 4.5z" fill="white" />
    </svg>
  );
}

export function WhatsAppIcon({ className = "w-5 h-5", size }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={`shrink-0 inline-block ${className}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="WhatsApp"
    >
      <rect width="24" height="24" rx="5.5" fill="#25D366" />
      <path
        d="M17.507 14.362c-.286-.144-1.696-.837-1.958-.933-.263-.096-.455-.144-.647.144-.191.287-.743.933-.911 1.124-.168.192-.336.216-.623.072-.287-.144-1.21-.446-2.306-1.423-.853-.76-1.428-1.7-1.596-1.987-.168-.287-.018-.442.126-.585.13-.13.287-.336.431-.504.144-.168.192-.287.288-.479.096-.192.048-.36-.024-.504-.072-.144-.647-1.558-.887-2.133-.233-.56-.47-.484-.647-.493-.167-.008-.36-.01-.552-.01s-.503.072-.766.36c-.263.287-1.006.983-1.006 2.398 0 1.414 1.03 2.78 1.174 2.972.144.192 2.027 3.096 4.91 4.343.686.296 1.222.473 1.639.606.689.219 1.317.188 1.812.114.553-.083 1.696-.693 1.936-1.362.24-.67.24-1.244.168-1.363-.072-.119-.264-.191-.55-.335z"
        fill="white"
      />
    </svg>
  );
}

export function LinkedInIcon({ className = "w-5 h-5", size }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={`shrink-0 inline-block ${className}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="LinkedIn"
    >
      <rect width="24" height="24" rx="5.5" fill="#0A66C2" />
      <circle cx="7.5" cy="7.3" r="1.45" fill="white" />
      <rect x="6.2" y="10" width="2.6" height="8" rx="0.5" fill="white" />
      <path
        d="M11 10h2.45v1.1c.5-.8 1.45-1.35 2.75-1.35 2.15 0 3.3 1.35 3.3 3.75V18h-2.6v-4c0-1.15-.45-1.9-1.5-1.9-.95 0-1.8.65-1.8 1.95V18H11v-8z"
        fill="white"
      />
    </svg>
  );
}

export function GoogleIcon({ className = "w-5 h-5", size }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={`shrink-0 inline-block ${className}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Google Profile"
    >
      <rect x="0.5" y="0.5" width="23" height="23" rx="5" fill="white" stroke="#E2E8F0" />
      <g transform="translate(4.32, 4.32) scale(0.64)">
        <path
          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
          fill="#4285F4"
        />
        <path
          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
          fill="#34A853"
        />
        <path
          d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
          fill="#FBBC05"
        />
        <path
          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
          fill="#EA4335"
        />
      </g>
    </svg>
  );
}
