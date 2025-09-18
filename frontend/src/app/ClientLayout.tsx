'use client';

import { useState } from "react";
import { AuthProvider } from "../contexts/AuthContext";
import { WebSocketProvider } from "../contexts/WebSocketContext";
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

export default function ClientLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [queryClient] = useState(() => new QueryClient());
  
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <WebSocketProvider>
          {children}
        </WebSocketProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}