import React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { 
  BookOpen, 
  Users, 
  Shield, 
  Award,
  GraduationCap,
  Target,
  Heart,
  ArrowRight,
  Phone,
  Mail,
  MapPin,
  Menu,
  X
} from "lucide-react";

export default function Refined() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

  return (
    <div className="min-h-screen bg-[#fafafa] font-sans text-[#2f3e3e]" style={{ fontFamily: '"Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif' }}>
      
      {/* Navbar */}
      <header className="sticky top-0 z-50 w-full bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80 border-b border-[#cfe5dd]/50 shadow-sm">
        <div className="container mx-auto px-4 h-20 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#6fbfb8] to-teal-700 flex items-center justify-center text-white">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div className="flex flex-col leading-tight">
              <span className="font-bold text-xl text-[#2f3e3e]">Excellence &</span>
              <span className="font-semibold text-sm text-[#6fbfb8]">Development School</span>
            </div>
          </div>
          
          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-8 font-medium text-sm">
            <a href="#" className="text-[#6fbfb8] font-semibold">Home</a>
            <a href="#" className="text-[#2f3e3e] hover:text-[#6fbfb8] transition-colors">About</a>
            <a href="#" className="text-[#2f3e3e] hover:text-[#6fbfb8] transition-colors">Admissions</a>
            <a href="#" className="text-[#2f3e3e] hover:text-[#6fbfb8] transition-colors">Academics</a>
            <a href="#" className="text-[#2f3e3e] hover:text-[#6fbfb8] transition-colors">School Life</a>
            <a href="#" className="text-[#2f3e3e] hover:text-[#6fbfb8] transition-colors">News</a>
          </nav>

          <div className="hidden md:flex items-center gap-4">
            <Button className="bg-[#6fbfb8] hover:bg-teal-700 text-white rounded-full px-6">
              Apply Now
            </Button>
          </div>

          {/* Mobile Menu Toggle */}
          <button 
            className="md:hidden p-2 text-[#2f3e3e]"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Nav */}
        {isMobileMenuOpen && (
          <div className="md:hidden bg-white border-t border-[#cfe5dd]/50 py-4 px-4 flex flex-col gap-4">
            <a href="#" className="text-[#6fbfb8] font-semibold">Home</a>
            <a href="#" className="text-[#2f3e3e]">About</a>
            <a href="#" className="text-[#2f3e3e]">Admissions</a>
            <a href="#" className="text-[#2f3e3e]">Academics</a>
            <a href="#" className="text-[#2f3e3e]">School Life</a>
            <a href="#" className="text-[#2f3e3e]">News</a>
            <Button className="bg-[#6fbfb8] hover:bg-teal-700 text-white rounded-full w-full mt-2">
              Apply Now
            </Button>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section className="relative w-full h-[600px] flex items-center justify-center overflow-hidden bg-gradient-to-br from-[#0f2027] via-[#203a43] to-[#2c5364]">
        {/* Subtle Pattern Overlay */}
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '32px 32px' }}></div>
        
        {/* Decorative Shapes */}
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-[#6fbfb8]/20 blur-3xl"></div>
        <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-[#cfe5dd]/20 blur-3xl"></div>

        <div className="relative z-10 container mx-auto px-4 flex flex-col items-center text-center text-white max-w-4xl mt-12">
          <span className="inline-block py-1 px-3 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-sm font-medium mb-6 text-[#cfe5dd]">
            Empowering the Next Generation
          </span>
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-6 leading-tight">
            Nurturing Excellence, <br className="hidden md:block"/> Shaping Tomorrow's Leaders.
          </h1>
          <p className="text-lg md:text-xl text-gray-200 mb-10 max-w-2xl font-light">
            Providing premium education with a holistic approach to academic, moral, and social development in the heart of Ghana.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
            <Button className="bg-[#6fbfb8] hover:bg-teal-600 text-white rounded-full px-8 py-6 text-lg h-auto">
              Start Enrollment
            </Button>
            <Button variant="outline" className="bg-transparent border-white/30 text-white hover:bg-white/10 rounded-full px-8 py-6 text-lg h-auto backdrop-blur-sm">
              Take a Virtual Tour
            </Button>
          </div>
        </div>
      </section>

      {/* Stats Bar */}
      <div className="relative -mt-16 z-20 container mx-auto px-4">
        <div className="bg-white rounded-2xl shadow-xl shadow-[#2f3e3e]/5 p-8 flex flex-wrap justify-between items-center gap-8 border border-gray-100">
          <div className="flex flex-col items-center flex-1 min-w-[150px]">
            <span className="text-4xl font-bold text-[#6fbfb8] mb-1">500+</span>
            <span className="text-sm text-gray-500 font-medium uppercase tracking-wider">Students</span>
          </div>
          <div className="hidden md:block w-px h-12 bg-gray-200"></div>
          <div className="flex flex-col items-center flex-1 min-w-[150px]">
            <span className="text-4xl font-bold text-[#6fbfb8] mb-1">20+</span>
            <span className="text-sm text-gray-500 font-medium uppercase tracking-wider">Expert Teachers</span>
          </div>
          <div className="hidden lg:block w-px h-12 bg-gray-200"></div>
          <div className="flex flex-col items-center flex-1 min-w-[150px]">
            <span className="text-4xl font-bold text-[#6fbfb8] mb-1">15+</span>
            <span className="text-sm text-gray-500 font-medium uppercase tracking-wider">Years Excellence</span>
          </div>
          <div className="hidden md:block w-px h-12 bg-gray-200"></div>
          <div className="flex flex-col items-center flex-1 min-w-[150px]">
            <span className="text-4xl font-bold text-[#6fbfb8] mb-1">98%</span>
            <span className="text-sm text-gray-500 font-medium uppercase tracking-wider">Pass Rate</span>
          </div>
        </div>
      </div>

      {/* Why Choose Us */}
      <section className="py-24 bg-[#fafafa]">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16 max-w-2xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold text-[#2f3e3e] mb-4">Why Choose Us</h2>
            <p className="text-gray-600">We offer a supportive and challenging environment that inspires students to achieve their highest potential.</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { icon: BookOpen, title: "Academic Excellence", desc: "Rigorous curriculum designed to challenge and engage every student." },
              { icon: Users, title: "Expert Faculty", desc: "Dedicated educators committed to personalized student growth." },
              { icon: Shield, title: "Safe Environment", desc: "A secure, inclusive campus where every child feels they belong." },
              { icon: Award, title: "Holistic Development", desc: "Focusing on character, leadership, and extracurricular achievements." }
            ].map((feature, i) => (
              <Card key={i} className="bg-white border-none shadow-md hover:shadow-xl transition-shadow duration-300 rounded-2xl group">
                <CardHeader>
                  <div className="w-14 h-14 rounded-xl bg-[#cfe5dd]/50 flex items-center justify-center mb-4 group-hover:bg-[#6fbfb8] transition-colors duration-300">
                    <feature.icon className="w-7 h-7 text-[#2f3e3e] group-hover:text-white transition-colors duration-300" />
                  </div>
                  <CardTitle className="text-xl font-bold text-[#2f3e3e]">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-gray-600 text-base">
                    {feature.desc}
                  </CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Mission / Vision / Values */}
      <section className="py-24 bg-white">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {[
              { icon: Target, title: "Our Mission", desc: "To provide a broad and balanced education that empowers students to reach their full potential and contribute meaningfully to society." },
              { icon: Shield, title: "Our Vision", desc: "To be the premier institution of learning in Ghana, recognized globally for producing innovative, disciplined, and morally sound leaders." },
              { icon: Heart, title: "Our Values", desc: "Integrity, Excellence, Respect, Innovation, and Community form the bedrock of everything we do and teach." }
            ].map((item, i) => (
              <div key={i} className="flex flex-col items-center text-center p-8 rounded-3xl border border-[#cfe5dd] bg-[#fafafa]/50 hover:bg-white hover:border-[#6fbfb8] transition-all duration-300">
                <div className="w-16 h-16 rounded-full bg-white shadow-sm border border-gray-100 flex items-center justify-center mb-6 text-[#6fbfb8]">
                  <item.icon className="w-8 h-8" />
                </div>
                <h3 className="text-2xl font-bold text-[#2f3e3e] mb-4">{item.title}</h3>
                <p className="text-gray-600 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Latest News */}
      <section className="py-24 bg-[#fafafa]">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-4">
            <div className="max-w-xl">
              <h2 className="text-3xl md:text-4xl font-bold text-[#2f3e3e] mb-4">Latest News & Events</h2>
              <p className="text-gray-600">Stay updated with the latest happenings, achievements, and upcoming events at our school.</p>
            </div>
            <Button variant="outline" className="text-[#6fbfb8] border-[#6fbfb8] hover:bg-[#6fbfb8] hover:text-white rounded-full group">
              View All News <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { 
                id: 1, 
                date: "Oct 12, 2023", 
                title: "Annual Science Fair Winners Announced", 
                excerpt: "Congratulations to our middle school students for their outstanding projects at this year's regional science fair.",
                img: "https://picsum.photos/seed/school1/400/220"
              },
              { 
                id: 2, 
                date: "Oct 05, 2023", 
                title: "Cultural Day Celebrations 2023", 
                excerpt: "A vibrant showcase of Ghana's rich heritage featuring traditional music, dance, and authentic cuisine.",
                img: "https://picsum.photos/seed/school2/400/220"
              },
              { 
                id: 3, 
                date: "Sep 28, 2023", 
                title: "New Sports Complex Inauguration", 
                excerpt: "The grand opening of our state-of-the-art sports facilities, ushering in a new era for our athletic programs.",
                img: "https://picsum.photos/seed/school3/400/220"
              }
            ].map((news) => (
              <div key={news.id} className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-lg transition-shadow duration-300 flex flex-col group">
                <div className="relative h-48 overflow-hidden bg-gray-200">
                  <img src={news.img} alt={news.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                </div>
                <div className="p-6 flex flex-col flex-grow">
                  <span className="text-sm font-semibold text-[#6fbfb8] mb-2">{news.date}</span>
                  <h3 className="text-xl font-bold text-[#2f3e3e] mb-3 leading-snug group-hover:text-[#6fbfb8] transition-colors">{news.title}</h3>
                  <p className="text-gray-600 mb-6 flex-grow">{news.excerpt}</p>
                  <a href="#" className="inline-flex items-center text-sm font-bold text-[#2f3e3e] hover:text-[#6fbfb8] transition-colors mt-auto">
                    Read More <ArrowRight className="w-4 h-4 ml-1" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Admissions CTA */}
      <section className="relative py-24 bg-gradient-to-r from-[#2f3e3e] to-[#1a2323] overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#6fbfb8]/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-[#cfe5dd]/10 rounded-full blur-3xl"></div>
        
        <div className="container mx-auto px-4 relative z-10 text-center">
          <h2 className="text-3xl md:text-5xl font-bold text-white mb-6">Ready to Join Our Community?</h2>
          <p className="text-gray-300 max-w-2xl mx-auto mb-10 text-lg">
            Admissions for the upcoming academic year are now open. Secure your child's future with Excellence & Development School.
          </p>
          <Button className="bg-[#6fbfb8] hover:bg-teal-500 text-white rounded-full px-10 py-6 text-lg font-semibold shadow-lg shadow-[#6fbfb8]/20">
            Apply Now for 2024
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white pt-20 pb-10 border-t border-gray-100">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 mb-16">
            
            {/* School Info */}
            <div>
              <div className="flex items-center gap-2 mb-6">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#6fbfb8] to-teal-700 flex items-center justify-center text-white">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <div className="flex flex-col leading-tight">
                  <span className="font-bold text-[#2f3e3e]">Excellence &</span>
                  <span className="font-semibold text-xs text-[#6fbfb8]">Development School</span>
                </div>
              </div>
              <p className="text-gray-600 mb-6">Nurturing excellence and shaping tomorrow's leaders through premium, holistic education.</p>
              <div className="space-y-3">
                <div className="flex items-center gap-3 text-gray-600">
                  <MapPin className="w-5 h-5 text-[#6fbfb8]" />
                  <span>123 Education Lane, Accra, Ghana</span>
                </div>
                <div className="flex items-center gap-3 text-gray-600">
                  <Phone className="w-5 h-5 text-[#6fbfb8]" />
                  <span>+233 (0) 555 123 456</span>
                </div>
                <div className="flex items-center gap-3 text-gray-600">
                  <Mail className="w-5 h-5 text-[#6fbfb8]" />
                  <span>admissions@excellence.edu.gh</span>
                </div>
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h4 className="text-lg font-bold text-[#2f3e3e] mb-6">Quick Links</h4>
              <ul className="grid grid-cols-2 gap-3">
                {['Home', 'About Us', 'Admissions', 'Academics', 'School Life', 'News & Events', 'Contact', 'Portal Login'].map((link, i) => (
                  <li key={i}>
                    <a href="#" className="text-gray-600 hover:text-[#6fbfb8] transition-colors">{link}</a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Newsletter */}
            <div>
              <h4 className="text-lg font-bold text-[#2f3e3e] mb-6">Newsletter</h4>
              <p className="text-gray-600 mb-4">Subscribe to receive updates, news, and school announcements.</p>
              <form className="flex flex-col gap-3" onSubmit={(e) => e.preventDefault()}>
                <Input type="email" placeholder="Your email address" className="bg-gray-50 border-gray-200 focus-visible:ring-[#6fbfb8] rounded-lg" />
                <Button className="bg-[#2f3e3e] hover:bg-gray-800 text-white rounded-lg w-full">
                  Subscribe
                </Button>
              </form>
            </div>
            
          </div>
          
          <div className="pt-8 border-t border-gray-100 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-gray-500">
            <p>&copy; {new Date().getFullYear()} Excellence & Development School. All rights reserved.</p>
            <div className="flex gap-6">
              <a href="#" className="hover:text-[#6fbfb8] transition-colors">Privacy Policy</a>
              <a href="#" className="hover:text-[#6fbfb8] transition-colors">Terms of Service</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
