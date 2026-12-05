import React from "react";
import Header from "./Header";
import Footer from "./Footer";

const MainLayout = ({ children }) => {
  return (
    <div className="min-h-screen w-full flex flex-col bg-first-white overflow-x-hidden">
      <Header />
      <main className="flex-1 w-full max-w-7xl mx-auto px-6 py-8 flex flex-col">
        {children}
      </main>
      <Footer />
    </div>
  );
};

export default MainLayout;