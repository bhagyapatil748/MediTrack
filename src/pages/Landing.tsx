import { Link } from 'react-router-dom'
import { Camera, MessageCircle, Mail, BarChart3, Pill, ArrowRight } from 'lucide-react'

const features = [
  {
    icon: Camera,
    title: 'Scan, don\u2019t type',
    body: 'Photograph a prescription slip or medicine strip. Groq Vision reads the name and dosage straight off it.',
  },
  {
    icon: MessageCircle,
    title: 'Ask your medicine cabinet',
    body: '\u201cWhat\u2019s low on stock?\u201d \u201cWhat do I take today?\u201d The AI assistant answers from your real data.',
  },
  {
    icon: Mail,
    title: 'Refill alerts, automatically',
    body: 'When a medicine drops below its threshold, an email lands in your inbox before you run out.',
  },
  {
    icon: BarChart3,
    title: 'See your adherence',
    body: 'Doses taken vs. missed, refill history, usage trends \u2014 charted, not buried in a spreadsheet.',
  },
]

export default function Landing() {
  return (
    <div className="min-h-screen bg-cream text-ink">
      {/* Nav */}
      <header className="max-w-6xl mx-auto px-6 h-20 flex items-center justify-between">
        <div className="flex items-center gap-2 font-display text-xl font-semibold text-pine">
          <Pill className="w-5 h-5 text-amber-dark" />
          MediTrack
        </div>
        <div className="flex items-center gap-3">
          <Link to="/login" className="focus-ring px-4 py-2 text-sm font-medium text-pine hover:underline">
            Log in
          </Link>
          <Link
            to="/signup"
            className="focus-ring px-5 py-2 rounded-full bg-pine text-cream text-sm font-medium hover:bg-pine-light transition-colors"
          >
            Get started
          </Link>
        </div>
      </header>

      {/* Hero styled as a torn prescription label */}
      <section className="max-w-6xl mx-auto px-6 pt-10 pb-24">
        <div className="relative bg-white rounded-2xl shadow-sm border border-pine/10 overflow-hidden">
          <div className="label-perforation absolute inset-x-0 top-0 h-3 bg-cream" />
          <div className="grid md:grid-cols-2 gap-10 p-10 md:p-16 pt-14">
            <div>
              <span className="inline-block font-mono text-xs uppercase tracking-widest text-amber-dark bg-amber/10 px-3 py-1 rounded-full mb-6">
                Rx \u00b7 Personal Medicine Manager
              </span>
              <h1 className="font-display text-4xl md:text-5xl font-semibold text-pine leading-[1.1] mb-6">
                Never miss a dose.
                <br />
                <span className="italic font-normal text-amber-dark">Never run out, either.</span>
              </h1>
              <p className="text-ink/70 text-lg leading-relaxed mb-8 max-w-md">
                MediTrack keeps every medication, refill, and dose on one label-style
                dashboard \u2014 and uses AI to read your prescriptions and answer your
                questions, so you don\u2019t have to.
              </p>
              <div className="flex items-center gap-4">
                <Link
                  to="/signup"
                  className="focus-ring flex items-center gap-2 px-6 py-3 rounded-full bg-amber text-ink font-medium hover:bg-amber-dark transition-colors"
                >
                  Start tracking free
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link to="/login" className="focus-ring text-sm font-medium text-pine hover:underline">
                  I already have an account
                </Link>
              </div>
            </div>

            {/* Mock label card */}
            <div className="bg-mint rounded-xl border border-pine/15 p-6 font-mono text-sm self-center">
              <div className="flex justify-between items-start border-b border-pine/20 pb-3 mb-3">
                <div>
                  <p className="text-pine font-semibold text-base">Atorvastatin</p>
                  <p className="text-ink/60">20mg \u00b7 Once daily, evening</p>
                </div>
                <span className="text-xs bg-amber/20 text-amber-dark px-2 py-1 rounded-full">
                  Refill soon
                </span>
              </div>
              <div className="flex justify-between text-ink/70">
                <span>Remaining</span>
                <span className="text-pine font-semibold">6 tablets</span>
              </div>
              <div className="flex justify-between text-ink/70">
                <span>Threshold</span>
                <span>10 tablets</span>
              </div>
              <div className="mt-4 pt-3 border-t border-pine/20 text-xs text-ink/50">
                Last dose logged today, 9:02 PM \u2014 Taken
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-6 pb-24">
        <h2 className="font-display text-2xl md:text-3xl text-pine mb-10 text-center">
          Everything a prescription label should do \u2014 and more
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map(({ icon: Icon, title, body }) => (
            <div key={title} className="bg-white rounded-xl border border-pine/10 p-6">
              <div className="w-10 h-10 rounded-full bg-pine/10 flex items-center justify-center mb-4">
                <Icon className="w-5 h-5 text-pine" />
              </div>
              <h3 className="font-display text-lg font-semibold text-ink mb-2">{title}</h3>
              <p className="text-sm text-ink/65 leading-relaxed">{body}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-pine/10 py-8 text-center text-sm text-ink/50">
        Built with Supabase, Groq, and Resend \u00b7 MediTrack {new Date().getFullYear()}
      </footer>
    </div>
  )
}
