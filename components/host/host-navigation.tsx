"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Car, Plus, BarChart3, Settings, Menu, X, ArrowLeft } from "lucide-react"
import { cn } from "@/lib/utils"
import Image from "next/image"

const navigationItems = [
  {
    name: "Overview",
    href: "/",
    icon: BarChart3,
  },
  {
    name: "My Listings",
    href: "/listings",
    icon: Car,
  },
  {
    name: "Add Listing",
    href: "/add-listing",
    icon: Plus,
  },
  {
    name: "Settings",
    href: "/settings",
    icon: Settings,
  },
]

export function HostNavigation() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const pathname = usePathname()

  return (
    <nav className="border-b border-border bg-black/95 backdrop-blur-sm sticky top-0 z-50">
      <div className="w-11/12 mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo and Back Link */}
         <Link href="/" className="text-2xl font-bold text-primary">
            <Image
              src="/logo/carrs.png"
              alt="Logo"
              width="200"
              height="75"
              className="block h-10 w-auto"
            />
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-6">
            {navigationItems.map((item) => {
              const IconComponent = item.icon
              const isActive = pathname === item.href
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={cn(
                    "flex items-center space-x-2 px-3 py-2 rounded-lg transition-colors font-medium",
                    isActive
                      ? "bg-primary/20 text-primary"
                      : "text-foreground hover:text-primary hover:bg-secondary/50",
                  )}
                >
                  <IconComponent className="h-4 w-4" />
                  <span>{item.name}</span>
                </Link>
              )
            })}
          </div>

          {/* Mobile Menu Button */}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden text-foreground hover:text-primary"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>

        {/* Mobile Navigation */}
        {isMobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-border">
            <div className="flex flex-col space-y-2">
              {navigationItems.map((item) => {
                const IconComponent = item.icon
                const isActive = pathname === item.href
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={cn(
                      "flex items-center space-x-2 px-3 py-2 rounded-lg transition-colors font-medium",
                      isActive
                        ? "bg-primary/20 text-primary"
                        : "text-foreground hover:text-primary hover:bg-secondary/50",
                    )}
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    <IconComponent className="h-4 w-4" />
                    <span>{item.name}</span>
                  </Link>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </nav>
  )
}
