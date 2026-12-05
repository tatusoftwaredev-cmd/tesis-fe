import React from "react";

const Footer = () => {
  return (
    <footer className="bg-first-blue px-6 py-4 mt-auto">
      <div className="flex justify-between items-center w-full bg-second-blue rounded-xl shadow-lg px-6 py-3">
        <p className="text-sm text-white">
          © {new Date().getFullYear()} Tatu. Todos los derechos reservados. Tatu Software. WIP.
        </p>
        <nav className="flex space-x-4 text-sm">
          <a href="/about" className="text-first-terracota hover:text-second-terracota">Acerca de</a>
          <a href="/contact" className="text-first-terracota hover:text-second-terracota">Contacto</a>
          <a href="/privacy" className="text-first-terracota hover:text-second-terracota">Privacidad</a>
        </nav>
      </div>
    </footer>
  );
};

export default Footer;