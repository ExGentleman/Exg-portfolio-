"use client";

import { useState } from "react";
import { Mail, Phone, MapPin, Send, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export function ContactForm() {
  const [submitted, setSubmitted] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    setIsSending(true);
    setSubmitError(null);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      });
      const result: unknown = await response.json();
      const errorMessage =
        typeof result === "object" &&
        result !== null &&
        "error" in result &&
        typeof result.error === "string"
          ? result.error
          : "Unable to send your message. Please try again.";

      if (!response.ok) {
        throw new Error(errorMessage);
      }

      setSubmitted(true);
    } catch (error) {
      setSubmitError(
        error instanceof Error && error.name === "Error"
          ? error.message
          : "Unable to send your message. Please try again.",
      );
    } finally {
      setIsSending(false);
    }
  };

  return (
    <section id="contact" className="py-24 bg-secondary/10">
      <div className="max-w-7xl mx-auto px-6">  
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
          <div>
            <h2 className="font-headline text-3xl md:text-5xl font-bold mb-8">Let's Collaborate</h2>
            <p className="text-muted-foreground mb-12 max-w-md">
              Available for full-time opportunities, freelance projects, or speaking engagements. Let's discuss how we can build something amazing together.
            </p>

            <div className="space-y-8">
              <a 
                href="mailto:exgentlemantech@gmail.com" 
                className="flex items-center gap-4 group/contact-item transition-all max-w-fit"
              >
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary group-hover/contact-item:bg-primary group-hover/contact-item:text-white transition-all">
                  <Mail size={20} />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-widest font-bold">Email Me</p>
                  <p className="text-lg font-medium group-hover/contact-item:text-accent transition-colors">info@exgentlemantechnologies.co.zw</p>
                </div>
              </a>
              
              <a 
                href="tel:+263714658133" 
                className="flex items-center gap-4 group/contact-item transition-all max-w-fit"
              >
                <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center text-accent group-hover/contact-item:bg-accent group-hover/contact-item:text-accent-foreground transition-all">
                  <Phone size={20} />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-widest font-bold">Call Me</p>
                  <p className="text-lg font-medium group-hover/contact-item:text-accent transition-colors">+263 71 465 8133</p>
                </div>
              </a>

              <a 
                href="https://maps.google.com/?q=Bindura+University+of+Science+Education,+Zimbabwe" 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center gap-4 group/contact-item transition-all max-w-fit"
              >
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary group-hover/contact-item:bg-primary group-hover/contact-item:text-white transition-all">
                  <MapPin size={20} />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-widest font-bold">Location</p>
                  <p className="text-lg font-medium group-hover/contact-item:text-accent transition-colors">Bindura, Zimbabwe</p>
                </div>
              </a>
            </div>
          </div>

          <div className="glass-morphism p-8 rounded-3xl border border-white/5 shadow-2xl">
            {submitted ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-12">
                <div className="w-20 h-20 rounded-full bg-accent/20 flex items-center justify-center text-accent mb-6 animate-bounce">
                  <CheckCircle2 size={40} />
                </div>
                <h3 className="font-headline text-2xl font-bold mb-2">Message Sent!</h3>
                <p className="text-muted-foreground">Thank you for reaching out. I'll get back to you within 4 hours.</p>
                <Button onClick={() => setSubmitted(false)} variant="link" className="mt-8 text-accent">Send another message</Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="absolute -left-[10000px]" aria-hidden="true">
                  <label htmlFor="contact-website">Leave this field empty</label>
                  <Input
                    id="contact-website"
                    name="website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label htmlFor="contact-name" className="text-sm font-medium pl-1">Full Name</label>
                    <Input id="contact-name" name="name" placeholder="ExGentleman Tech" maxLength={120} required className="bg-background/50 border-white/10" />
                  </div>
                  <div className="space-y-2">
                    <label htmlFor="contact-email" className="text-sm font-medium pl-1">Email Address</label>
                    <Input id="contact-email" name="email" type="email" placeholder="exgentleman@tech.com" maxLength={254} required className="bg-background/50 border-white/10" />
                  </div>
                </div>
                <div className="space-y-2">
                  <label htmlFor="contact-subject" className="text-sm font-medium pl-1">Subject</label>
                  <Input id="contact-subject" name="subject" placeholder="Project Inquiry" maxLength={160} className="bg-background/50 border-white/10" />
                </div>
                <div className="space-y-2">
                  <label htmlFor="contact-message" className="text-sm font-medium pl-1">Message</label>
                  <Textarea id="contact-message" name="message" placeholder="Tell me about your project..." maxLength={5000} className="min-h-[150px] bg-background/50 border-white/10" required />
                </div>
                {submitError && (
                  <p role="alert" className="text-sm text-red-500">{submitError}</p>
                )}
                <Button type="submit" disabled={isSending} className="w-full h-12 bg-primary text-white font-bold text-lg hover:bg-primary/90 hover:scale-[1.02] transition-all group disabled:cursor-not-allowed disabled:opacity-60">
                  {isSending ? "Sending..." : "Send Message"}
                  <Send className="ml-2 w-4 h-4 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                </Button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
