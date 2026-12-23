import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { CheckCircle2, Mail, MapPin, MessageCircle, Phone, Send } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PLATFORM_CONFIG } from '../config/platform';
import { buildTelLink, buildWhatsAppLink } from '../lib/utils';

interface ContactFormValues {
  name: string;
  email: string;
  phone: string;
  topic: string;
  message: string;
}

export const ContactPage: React.FC = () => {
  const { submitContactMessage } = useApp();
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormValues>({
    defaultValues: { topic: 'Pharmacy Onboarding & Verification' },
  });

  const onSubmit = (data: ContactFormValues) => {
    submitContactMessage({
      name: data.name,
      email: data.email,
      phone: data.phone || undefined,
      topic: data.topic,
      message: data.message,
    });
    setSubmitted(true);
    reset({ topic: 'Pharmacy Onboarding & Verification' });
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center max-w-2xl mx-auto mb-10">
        <p className="text-xs font-bold uppercase tracking-wider text-teal-700">Contact Us</p>
        <h1 className="mt-1 text-3xl font-extrabold text-slate-900">Get in Touch with MediConnect</h1>
        <p className="mt-2 text-sm text-slate-600">
          Questions about pharmacy verification, storefront plans, QR setup, or partnerships? Reach
          out to our support team.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-4">
          {[
            {
              icon: Mail,
              title: 'Verification & Support Email',
              detail: PLATFORM_CONFIG.verificationEmail,
              sub: 'Store verification requests & platform support',
              href: `mailto:${PLATFORM_CONFIG.verificationEmail}`,
            },
            {
              icon: Phone,
              title: 'Call Helpline',
              detail: PLATFORM_CONFIG.callNumber,
              sub: 'Tap to call directly',
              href: buildTelLink(PLATFORM_CONFIG.callNumber),
            },
            {
              icon: MessageCircle,
              title: 'WhatsApp Support',
              detail: PLATFORM_CONFIG.whatsappNumber,
              sub: 'Instant WhatsApp assistance',
              href: buildWhatsAppLink(
                PLATFORM_CONFIG.whatsappNumber,
                'Hello MediConnect, I have an enquiry.'
              ),
              external: true,
            },
            {
              icon: MapPin,
              title: 'Registered Office',
              detail: 'HSR Layout, Sector 2, Bengaluru',
              sub: 'Karnataka 560102, India',
            },
          ].map((item) => (
            <div key={item.title} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card flex gap-4">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-700 shrink-0">
                <item.icon className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  {item.title}
                </p>
                {item.href ? (
                  <a
                    href={item.href}
                    target={item.external ? '_blank' : undefined}
                    rel={item.external ? 'noreferrer' : undefined}
                    className="mt-0.5 text-base font-bold text-teal-800 hover:underline block truncate"
                  >
                    {item.detail}
                  </a>
                ) : (
                  <p className="mt-0.5 text-base font-bold text-slate-900">{item.detail}</p>
                )}
                <p className="mt-0.5 text-xs text-slate-500">{item.sub}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-card">
          {submitted ? (
            <div className="py-10 text-center space-y-3">
              <CheckCircle2 className="h-12 w-12 text-emerald-600 mx-auto" />
              <h2 className="text-xl font-extrabold text-slate-900">Message Submitted</h2>
              <p className="text-sm text-slate-600 max-w-sm mx-auto">
                Thank you for contacting MediConnect. Your message has been logged in the prototype
                session.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="mt-2 rounded-xl bg-teal-700 hover:bg-teal-800 px-5 py-2.5 text-sm font-semibold text-white"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Full Name *
                  </label>
                  <input
                    {...register('name', { required: 'Please enter your name' })}
                    placeholder="e.g. Amit Verma"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:bg-white focus:border-teal-500 outline-none"
                  />
                  {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name.message}</p>}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    {...register('email', {
                      required: 'Please enter your email',
                      pattern: { value: /\S+@\S+\.\S+/, message: 'Enter a valid email' },
                    })}
                    placeholder="amit@example.com"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:bg-white focus:border-teal-500 outline-none"
                  />
                  {errors.email && (
                    <p className="mt-1 text-xs text-rose-600">{errors.email.message}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Phone Number (Optional)
                  </label>
                  <input
                    {...register('phone')}
                    placeholder="+91 98XXXXXXXX"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:bg-white focus:border-teal-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">Topic</label>
                  <select
                    {...register('topic')}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:bg-white focus:border-teal-500 outline-none"
                  >
                    <option>Pharmacy Onboarding &amp; Verification</option>
                    <option>Subscription Plans (Basic / Premium / Pro)</option>
                    <option>Subdomain &amp; QR Code Support</option>
                    <option>Report an Issue</option>
                    <option>General Enquiry</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Message *
                </label>
                <textarea
                  rows={5}
                  {...register('message', {
                    required: 'Please write your message',
                    minLength: { value: 10, message: 'Message must be at least 10 characters' },
                  })}
                  placeholder="How can our team help you?"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:bg-white focus:border-teal-500 outline-none resize-none"
                />
                {errors.message && (
                  <p className="mt-1 text-xs text-rose-600">{errors.message.message}</p>
                )}
              </div>

              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-teal-700 hover:bg-teal-800 py-3 text-sm font-bold text-white transition-colors"
              >
                <Send className="h-4 w-4" /> Send Message
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
