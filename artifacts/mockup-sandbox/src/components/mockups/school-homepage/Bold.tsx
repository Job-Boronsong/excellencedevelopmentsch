import React from "react";
import {
  BookOpen,
  GraduationCap,
  Users,
  Trophy,
  ChevronRight,
  Menu,
  Facebook,
  Instagram,
  Youtube,
  Mail,
  MapPin,
  Phone,
  ArrowRight,
  Quote
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function Bold() {
  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 selection:bg-teal-500 selection:text-white flex flex-col">
      {/* 1. Navbar */}
      <header className="sticky top-0 z-50 w-full bg-[#1e2a2a] text-white border-b border-teal-500/20 shadow-lg">
        <div className="container mx-auto px-4 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-teal-400 to-emerald-500 flex items-center justify-center shadow-lg shadow-teal-500/20">
              <BookOpen className="w-6 h-6 text-white" />
            </div>
            <div className="font-bold leading-tight">
              <span className="block text-lg tracking-tight">Excellence &</span>
              <span className="block text-sm text-teal-400 tracking-wider uppercase">Development School</span>
            </div>
          </div>
          
          <nav className="hidden lg:flex items-center gap-8 font-medium">
            <a href="#" className="text-teal-400 border-b-2 border-teal-400 pb-1">Home</a>
            <a href="#" className="hover:text-teal-300 transition-colors">About Us</a>
            <a href="#" className="hover:text-teal-300 transition-colors">Academics</a>
            <a href="#" className="hover:text-teal-300 transition-colors">Admissions</a>
            <a href="#" className="hover:text-teal-300 transition-colors">Student Life</a>
          </nav>
          
          <div className="hidden lg:flex items-center gap-4">
            <Button className="bg-teal-500 hover:bg-teal-400 text-[#1e2a2a] font-bold rounded-full px-6 shadow-[0_0_15px_rgba(20,184,166,0.3)] hover:shadow-[0_0_25px_rgba(20,184,166,0.5)] transition-all">
              Apply Now
            </Button>
          </div>
          
          <button className="lg:hidden text-slate-300 hover:text-white">
            <Menu className="w-6 h-6" />
          </button>
        </div>
      </header>

      <main className="flex-grow">
        {/* 2. Hero */}
        <section className="relative overflow-hidden bg-[#1e2a2a] pt-20 pb-32 lg:pt-32 lg:pb-48">
          <div className="absolute inset-0 bg-gradient-to-br from-[#1e2a2a] via-[#153b38] to-[#0a524a] opacity-90"></div>
          
          {/* Animated decorative dots */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-1/4 left-10 w-2 h-2 rounded-full bg-teal-400 animate-ping"></div>
            <div className="absolute top-1/3 right-20 w-3 h-3 rounded-full bg-emerald-400 animate-pulse delay-75"></div>
            <div className="absolute bottom-1/4 left-1/4 w-4 h-4 rounded-full bg-teal-300 opacity-50 blur-sm"></div>
            <div className="absolute top-20 right-1/3 w-64 h-64 border border-teal-500/10 rounded-full animate-[spin_60s_linear_infinite]"></div>
            <div className="absolute -bottom-10 -right-10 w-96 h-96 border border-teal-400/20 rounded-full animate-[spin_40s_linear_infinite_reverse]"></div>
          </div>
          
          <div className="container mx-auto px-4 relative z-10">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/10 border border-teal-500/30 text-teal-300 text-sm font-semibold tracking-wide mb-6">
                  <span className="w-2 h-2 rounded-full bg-teal-400 animate-pulse"></span>
                  Admissions Open for 2024/2025
                </div>
                <h1 className="text-5xl lg:text-7xl font-extrabold text-white leading-tight mb-6">
                  Empowering the <br/>
                  <span className="relative inline-block">
                    <span className="relative z-10 text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-emerald-300">Next Generation</span>
                    <span className="absolute bottom-2 left-0 w-full h-3 bg-teal-500/30 -z-10 skew-x-12"></span>
                  </span>
                  <br/> of Leaders.
                </h1>
                <p className="text-lg lg:text-xl text-teal-50/80 mb-8 max-w-xl leading-relaxed">
                  A premier educational institution in Ghana dedicated to academic excellence, character development, and shaping holistic global citizens.
                </p>
                <div className="flex flex-wrap items-center gap-4">
                  <Button size="lg" className="bg-teal-500 hover:bg-teal-400 text-[#1e2a2a] font-bold rounded-full px-8 h-14 text-lg">
                    Discover Our School
                  </Button>
                  <Button size="lg" variant="outline" className="border-teal-500 text-teal-400 hover:bg-teal-500/10 rounded-full px-8 h-14 text-lg bg-transparent">
                    View Academic Programs
                  </Button>
                </div>
              </div>
              
              <div className="relative hidden lg:block h-full">
                {/* Abstract shape representing hero visual */}
                <div className="relative w-full aspect-square max-w-md ml-auto">
                  <div className="absolute inset-0 bg-gradient-to-tr from-teal-500 to-emerald-400 rounded-[30%_70%_70%_30%/30%_30%_70%_70%] animate-[morph_8s_ease-in-out_infinite] shadow-2xl shadow-teal-500/20"></div>
                  <img src="https://picsum.photos/seed/ghanahero/600/600" alt="Students" className="absolute inset-2 object-cover rounded-[30%_70%_70%_30%/30%_30%_70%_70%] animate-[morph_8s_ease-in-out_infinite_reverse] mix-blend-overlay opacity-80 grayscale" />
                  
                  {/* Floating Card */}
                  <div className="absolute -bottom-8 -left-12 bg-white rounded-xl p-6 shadow-2xl border border-slate-100 max-w-xs animate-bounce" style={{animationDuration: '3s'}}>
                    <Quote className="w-8 h-8 text-teal-500 mb-3 opacity-50" />
                    <p className="text-sm font-medium text-slate-700 italic mb-3">
                      "The dedication of the teachers here is unmatched. My child has blossomed both academically and socially."
                    </p>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-slate-200">
                        <img src="https://picsum.photos/seed/parent1/100/100" alt="Parent" className="w-full h-full object-cover rounded-full" />
                      </div>
                      <div>
                        <div className="text-sm font-bold text-[#1e2a2a]">Mrs. Osei</div>
                        <div className="text-xs text-slate-500">Parent, Grade 6</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Stats strip */}
        <section className="bg-teal-700 text-white relative z-20">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-teal-600/50">
              <div className="py-8 px-4 text-center">
                <div className="text-4xl md:text-5xl font-black mb-1">500+</div>
                <div className="text-teal-200 font-medium text-sm md:text-base uppercase tracking-wider">Students Enrolled</div>
              </div>
              <div className="py-8 px-4 text-center">
                <div className="text-4xl md:text-5xl font-black mb-1">50+</div>
                <div className="text-teal-200 font-medium text-sm md:text-base uppercase tracking-wider">Expert Teachers</div>
              </div>
              <div className="py-8 px-4 text-center">
                <div className="text-4xl md:text-5xl font-black mb-1">15</div>
                <div className="text-teal-200 font-medium text-sm md:text-base uppercase tracking-wider">Years of Excellence</div>
              </div>
              <div className="py-8 px-4 text-center">
                <div className="text-4xl md:text-5xl font-black mb-1">98%</div>
                <div className="text-teal-200 font-medium text-sm md:text-base uppercase tracking-wider">BECE Pass Rate</div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Why Choose Us */}
        <section className="py-24 bg-white">
          <div className="container mx-auto px-4">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <h2 className="text-teal-600 font-bold tracking-wider uppercase mb-3 text-sm">Why Excellence & Development</h2>
              <h3 className="text-4xl md:text-5xl font-extrabold text-[#1e2a2a] mb-6">Building the foundation for a brighter tomorrow.</h3>
              <p className="text-slate-600 text-lg">We provide a nurturing environment where every child is encouraged to discover their potential and excel.</p>
            </div>
            
            <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
              <div className="group bg-slate-50 rounded-2xl p-8 border-l-4 border-teal-500 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                <div className="w-16 h-16 rounded-xl bg-teal-100 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <GraduationCap className="w-8 h-8 text-teal-600" />
                </div>
                <h4 className="text-2xl font-bold text-[#1e2a2a] mb-3">Academic Excellence</h4>
                <p className="text-slate-600">Rigorous curriculum designed to challenge students and foster critical thinking, preparing them for top senior high schools.</p>
              </div>
              
              <div className="group bg-slate-50 rounded-2xl p-8 border-l-4 border-emerald-500 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                <div className="w-16 h-16 rounded-xl bg-emerald-100 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <Users className="w-8 h-8 text-emerald-600" />
                </div>
                <h4 className="text-2xl font-bold text-[#1e2a2a] mb-3">Dedicated Staff</h4>
                <p className="text-slate-600">Our experienced educators are passionate about teaching and committed to the individual growth of every student.</p>
              </div>
              
              <div className="group bg-slate-50 rounded-2xl p-8 border-l-4 border-teal-400 hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                <div className="w-16 h-16 rounded-xl bg-teal-50 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <BookOpen className="w-8 h-8 text-teal-500" />
                </div>
                <h4 className="text-2xl font-bold text-[#1e2a2a] mb-3">Holistic Education</h4>
                <p className="text-slate-600">Beyond academics, we focus on moral values, sports, arts, and technology to develop well-rounded individuals.</p>
              </div>
              
              <div className="group bg-slate-50 rounded-2xl p-8 border-l-4 border-[#1e2a2a] hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                <div className="w-16 h-16 rounded-xl bg-slate-200 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <Trophy className="w-8 h-8 text-[#1e2a2a]" />
                </div>
                <h4 className="text-2xl font-bold text-[#1e2a2a] mb-3">Modern Facilities</h4>
                <p className="text-slate-600">Equipped with science and computer labs, a well-stocked library, and safe recreational areas for optimal learning.</p>
              </div>
            </div>
          </div>
        </section>

        {/* 5. Mission/Vision/Values */}
        <section className="bg-[#1e2a2a] text-white">
          <div className="grid md:grid-cols-3 h-full">
            <div className="p-12 lg:p-20 bg-[#1e2a2a]">
              <div className="w-12 h-12 bg-teal-500/20 rounded-full flex items-center justify-center mb-6">
                <span className="text-teal-400 font-bold text-xl">M</span>
              </div>
              <h3 className="text-3xl font-bold mb-4">Our Mission</h3>
              <p className="text-slate-300 leading-relaxed">
                To provide quality education that empowers students with knowledge, skills, and strong moral principles to thrive in a changing world and contribute positively to society.
              </p>
            </div>
            <div className="p-12 lg:p-20 bg-[#152020]">
              <div className="w-12 h-12 bg-emerald-500/20 rounded-full flex items-center justify-center mb-6">
                <span className="text-emerald-400 font-bold text-xl">V</span>
              </div>
              <h3 className="text-3xl font-bold mb-4">Our Vision</h3>
              <p className="text-slate-300 leading-relaxed">
                To be the leading educational institution in Ghana, recognized for academic excellence, innovation, and shaping future leaders of integrity.
              </p>
            </div>
            <div className="p-12 lg:p-20 bg-[#0f1717]">
              <div className="w-12 h-12 bg-teal-300/20 rounded-full flex items-center justify-center mb-6">
                <span className="text-teal-300 font-bold text-xl">V</span>
              </div>
              <h3 className="text-3xl font-bold mb-4">Our Values</h3>
              <ul className="space-y-3 text-slate-300">
                <li className="flex items-center gap-3"><span className="w-2 h-2 rounded-full bg-teal-500"></span> Excellence</li>
                <li className="flex items-center gap-3"><span className="w-2 h-2 rounded-full bg-teal-500"></span> Integrity</li>
                <li className="flex items-center gap-3"><span className="w-2 h-2 rounded-full bg-teal-500"></span> Discipline</li>
                <li className="flex items-center gap-3"><span className="w-2 h-2 rounded-full bg-teal-500"></span> Compassion</li>
              </ul>
            </div>
          </div>
        </section>

        {/* 6. School Life Gallery */}
        <section className="py-24 bg-slate-50">
          <div className="container mx-auto px-4">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
              <div className="max-w-2xl">
                <h2 className="text-teal-600 font-bold tracking-wider uppercase mb-3 text-sm">School Life</h2>
                <h3 className="text-4xl font-extrabold text-[#1e2a2a]">Experience Excellence</h3>
              </div>
              <Button variant="outline" className="border-teal-500 text-teal-600 hover:bg-teal-50 w-fit">
                View Full Gallery <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 auto-rows-[200px]">
              {[
                { seed: "ghana1", col: "col-span-2 md:col-span-2", row: "row-span-2" },
                { seed: "ghana2", col: "col-span-1 md:col-span-1", row: "row-span-1" },
                { seed: "ghana3", col: "col-span-1 md:col-span-1", row: "row-span-1" },
                { seed: "ghana4", col: "col-span-2 md:col-span-2", row: "row-span-1" },
                { seed: "ghana5", col: "col-span-1 md:col-span-1", row: "row-span-1" },
                { seed: "ghana6", col: "col-span-1 md:col-span-1", row: "row-span-1" },
              ].map((img, i) => (
                <div key={i} className={`relative group rounded-xl overflow-hidden ${img.col} ${img.row}`}>
                  <img 
                    src={`https://picsum.photos/seed/${img.seed}/800/600`} 
                    alt={`School Life ${i+1}`}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-[#1e2a2a]/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center backdrop-blur-sm">
                    <Button className="bg-teal-500 hover:bg-teal-400 text-[#1e2a2a] font-bold transform translate-y-4 group-hover:translate-y-0 transition-all duration-300">
                      View Image
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 7. Admissions CTA */}
        <section className="relative py-24 overflow-hidden bg-teal-900">
          <div className="absolute inset-0">
            <img src="https://picsum.photos/seed/admissions/1920/1080" alt="Background" className="w-full h-full object-cover opacity-20 mix-blend-luminosity" />
            <div className="absolute inset-0 bg-gradient-to-r from-teal-900 via-teal-900/90 to-transparent"></div>
          </div>
          
          <div className="container mx-auto px-4 relative z-10">
            <div className="max-w-2xl">
              <h2 className="text-4xl md:text-5xl font-black text-white mb-6">Ready to shape your child's future?</h2>
              <p className="text-teal-100 text-lg mb-8">
                Join the Excellence & Development family today. We are currently accepting applications for the upcoming academic year. Space is limited.
              </p>
              <div className="flex flex-wrap gap-4">
                <Button size="lg" className="bg-white hover:bg-slate-100 text-teal-900 font-bold rounded-full px-8 h-14 text-lg">
                  Start Application
                </Button>
                <Button size="lg" variant="outline" className="border-teal-400 text-white hover:bg-teal-800 rounded-full px-8 h-14 text-lg">
                  Contact Admissions
                </Button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 8. Footer */}
      <footer className="bg-[#152020] text-slate-300 pt-20 pb-10 border-t border-teal-900">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
            <div>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-8 h-8 rounded-lg bg-teal-500 flex items-center justify-center">
                  <BookOpen className="w-5 h-5 text-[#1e2a2a]" />
                </div>
                <div className="font-bold text-white leading-tight">
                  <span className="block text-base tracking-tight">Excellence &</span>
                  <span className="block text-xs text-teal-400 uppercase">Development</span>
                </div>
              </div>
              <p className="text-sm text-slate-400 mb-6">
                Nurturing minds, building character, and empowering the next generation of leaders in Ghana since 2009.
              </p>
              <div className="flex gap-4">
                <a href="#" className="w-10 h-10 rounded-full bg-[#1e2a2a] flex items-center justify-center hover:bg-teal-500 hover:text-[#1e2a2a] transition-colors">
                  <Facebook className="w-5 h-5" />
                </a>
                <a href="#" className="w-10 h-10 rounded-full bg-[#1e2a2a] flex items-center justify-center hover:bg-teal-500 hover:text-[#1e2a2a] transition-colors">
                  <Instagram className="w-5 h-5" />
                </a>
                <a href="#" className="w-10 h-10 rounded-full bg-[#1e2a2a] flex items-center justify-center hover:bg-teal-500 hover:text-[#1e2a2a] transition-colors">
                  <Youtube className="w-5 h-5" />
                </a>
              </div>
            </div>
            
            <div>
              <h4 className="text-white font-bold text-lg mb-6">Quick Links</h4>
              <ul className="space-y-3">
                <li><a href="#" className="hover:text-teal-400 flex items-center gap-2"><ChevronRight className="w-4 h-4 text-teal-500" /> About Us</a></li>
                <li><a href="#" className="hover:text-teal-400 flex items-center gap-2"><ChevronRight className="w-4 h-4 text-teal-500" /> Academics</a></li>
                <li><a href="#" className="hover:text-teal-400 flex items-center gap-2"><ChevronRight className="w-4 h-4 text-teal-500" /> Admissions</a></li>
                <li><a href="#" className="hover:text-teal-400 flex items-center gap-2"><ChevronRight className="w-4 h-4 text-teal-500" /> School Calendar</a></li>
                <li><a href="#" className="hover:text-teal-400 flex items-center gap-2"><ChevronRight className="w-4 h-4 text-teal-500" /> Latest News</a></li>
              </ul>
            </div>
            
            <div>
              <h4 className="text-white font-bold text-lg mb-6">Contact Us</h4>
              <ul className="space-y-4">
                <li className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-teal-500 shrink-0 mt-0.5" />
                  <span>123 Education Drive,<br/>Accra, Greater Accra, Ghana</span>
                </li>
                <li className="flex items-center gap-3">
                  <Phone className="w-5 h-5 text-teal-500 shrink-0" />
                  <span>+233 24 123 4567</span>
                </li>
                <li className="flex items-center gap-3">
                  <Mail className="w-5 h-5 text-teal-500 shrink-0" />
                  <span>info@edschool.edu.gh</span>
                </li>
              </ul>
            </div>
            
            <div>
              <h4 className="text-white font-bold text-lg mb-6">Newsletter</h4>
              <p className="text-sm text-slate-400 mb-4">Subscribe to receive updates, access to exclusive deals, and more.</p>
              <form className="flex flex-col gap-3" onSubmit={(e) => e.preventDefault()}>
                <Input 
                  type="email" 
                  placeholder="Enter your email address" 
                  className="bg-[#1e2a2a] border-[#2f3e3e] text-white focus-visible:ring-teal-500 placeholder:text-slate-500"
                />
                <Button className="w-full bg-teal-500 hover:bg-teal-400 text-[#1e2a2a] font-bold">
                  Subscribe
                </Button>
              </form>
            </div>
          </div>
          
          <div className="pt-8 border-t border-[#2f3e3e] flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-slate-500">
            <p>&copy; {new Date().getFullYear()} Excellence & Development School. All rights reserved.</p>
            <div className="flex gap-6">
              <a href="#" className="hover:text-teal-400">Privacy Policy</a>
              <a href="#" className="hover:text-teal-400">Terms of Service</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
