/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    darkMode: "class",
    theme: {
        extend: {
            colors: {
                "primary": "#10b981", // Electric Green
                "primary-hover": "#059669",
                "background-light": "#f8fafc",
                "text-primary": "#1e293b", // Slate 800
                "text-secondary": "#64748b", // Slate 500
                "surface-light": "#ffffff",
                "surface-border": "#e2e8f0", // Slate 200
                "surface-highlight": "#f1f5f9", // Slate 100
            },
            fontFamily: {
                "display": ["Inter", "sans-serif"],
                "body": ["Inter", "sans-serif"],
            },
            backgroundImage: {
                'premium-sheen': 'linear-gradient(145deg, rgba(255,255,255,0.4) 0%, rgba(255,255,255,0) 100%)',
                'glass-panel': 'linear-gradient(to bottom right, rgba(255, 255, 255, 0.7), rgba(255, 255, 255, 0.4))',
            },
            boxShadow: {
                'glow': '0 0 20px -5px rgba(16, 185, 129, 0.3)',
                'glow-plum': '0 0 30px -10px rgba(88, 28, 135, 0.15)',
                'inner-lg': 'inset 0 2px 4px 0 rgba(0, 0, 0, 0.05)',
                'premium': '0 10px 40px -10px rgba(0, 0, 0, 0.08)',
                'glass': '0 4px 30px rgba(0, 0, 0, 0.05)',
            },
            animation: {
                "spin-slow": "spin 3s linear infinite",
                "pulse-slow": "pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite",
            },
        },
    },
    plugins: [],
}
