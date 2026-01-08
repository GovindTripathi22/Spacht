import React, { createContext, useContext, useState } from 'react';
import * as ClerkReact from '@clerk/clerk-react';

const PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

// --- Mock Implementations for Dev Mode (No Key) ---

const MockUserContext = createContext(null);

export const MockClerkProvider = ({ children }) => {
    const [user, setUser] = useState({
        fullName: "Demo User",
        primaryEmailAddress: { emailAddress: "demo@spacht.com" },
        imageUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=Felix"
    });

    return (
        <MockUserContext.Provider value={{ user, setUser }}>
            {children}
        </MockUserContext.Provider>
    );
};

export const MockSignedIn = ({ children }) => {
    const { user } = useContext(MockUserContext);
    return user ? <>{children}</> : null;
};

export const MockSignedOut = ({ children }) => {
    const { user } = useContext(MockUserContext);
    return !user ? <>{children}</> : null;
};

export const MockSignInButton = ({ mode, children }) => {
    const { setUser } = useContext(MockUserContext);
    return (
        <div onClick={() => setUser({ fullName: "Demo User" })}>
            {children || <button>Sign In (Mock)</button>}
        </div>
    );
};

export const MockUserButton = () => {
    const { user, setUser } = useContext(MockUserContext);
    if (!user) return null;
    return (
        <button onClick={() => setUser(null)} className="h-9 w-9 rounded-full overflow-hidden border-2 border-surface-border">
            <img src={user.imageUrl} alt="User" />
        </button>
    );
};

export const useMockUser = () => {
    const { user } = useContext(MockUserContext);
    return {
        user,
        isSignedIn: !!user,
        isLoaded: true
    };
};


// --- Export Switcher ---

export const ClerkProvider = PUBLISHABLE_KEY ? ClerkReact.ClerkProvider : MockClerkProvider;
export const SignedIn = PUBLISHABLE_KEY ? ClerkReact.SignedIn : MockSignedIn;
export const SignedOut = PUBLISHABLE_KEY ? ClerkReact.SignedOut : MockSignedOut;
export const SignInButton = PUBLISHABLE_KEY ? ClerkReact.SignInButton : MockSignInButton;
export const UserButton = PUBLISHABLE_KEY ? ClerkReact.UserButton : MockUserButton;
export const useUser = PUBLISHABLE_KEY ? ClerkReact.useUser : useMockUser;

export { PUBLISHABLE_KEY };
