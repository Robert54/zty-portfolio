import Link from "next/link";
import { Button } from "./ui/button";

// components
import Nav from "./Nav";
import MobileNav from "./MobileNav";

const Header = () => {
  return (
    // z-30 keeps the logo and button clickable above the home page's particle canvas
    <header className="relative z-30 py-6 xl:py-8 text-white">
      <div className="container mx-auto flex justify-between items-center">
        {/* logo */}
        <Link href="/" aria-label="Tingyu Zhang, home">
          <span className="block text-4xl font-semibold">
            Tingyu<span className="text-accent">.</span>
          </span>
        </Link>

        {/* desktop nav & get in touch button */}
        <div className="hidden xl:flex items-center gap-10">
          <Nav />
          <Button asChild>
            <Link href="/contact">Get in touch</Link>
          </Button>
        </div>

        {/* mobile nav */}
        <div className="xl:hidden relative z-50 cursor-pointer">
          <MobileNav />
        </div>
      </div>
    </header>
  );
};

export default Header;
