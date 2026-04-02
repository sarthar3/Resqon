import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks';
import { motion } from 'framer-motion';
import { useEffect } from 'react';

export default function Home() {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  useEffect(() => {
    if (isAuthenticated && user) {
      navigate(`/${user.role}`);
    }
  }, [isAuthenticated, user]);

  const features = [
    {
      icon: '🆘',
      title: 'Emergency SOS',
      description: 'Report emergencies instantly with location and details',
      color: 'from-red-500 to-pink-500',
    },
    {
      icon: '🚑',
      title: 'Fast Response',
      description: 'Nearest responders alerted immediately',
      color: 'from-orange-500 to-red-500',
    },
    {
      icon: '📍',
      title: 'Real-time Tracking',
      description: 'Track rescue teams on live map',
      color: 'from-purple-500 to-pink-500',
    },
    {
      icon: '🤖',
      title: 'AI Assistance',
      description: 'AI agents optimize emergency response',
      color: 'from-cyan-500 to-blue-500',
    },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1, delayChildren: 0.3 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: 'easeOut' } },
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 overflow-hidden">
      {/* Animated background orbs */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-red-500/20 rounded-full blur-3xl animate-pulse"></div>
      {/* @ts-ignore */}
      <div 
        className="absolute bottom-0 right-0 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl animate-pulse" 
        // @ts-ignore
        // eslint-disable-next-line
        style={{ animationDelay: '1s' }}
      ></div>
      {/* @ts-ignore */}
      <div 
        className="absolute top-1/2 left-1/2 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl animate-pulse" 
        // @ts-ignore
        // eslint-disable-next-line
        style={{ animationDelay: '2s' }}
      ></div>

      {/* Navigation */}
      <nav className="sticky top-0 backdrop-blur-2xl bg-slate-950/50 border-b border-white/5 z-50">
        <div className="max-w-7xl mx-auto px-6 py-5 flex justify-between items-center">
          <motion.div
            className="text-3xl font-bold bg-gradient-to-r from-red-500 to-pink-500 bg-clip-text text-transparent font-mono flex items-center gap-2"
            whileHover={{ scale: 1.05 }}
          >
            🆘 RescueAI
          </motion.div>
          {!isAuthenticated && (
            <div className="flex gap-3">
              <motion.button
                onClick={() => navigate('/auth/login')}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-6 py-2 rounded-lg text-white/80 hover:text-white transition-colors border border-white/10 hover:border-white/30 backdrop-blur-sm"
              >
                Sign In
              </motion.button>
              <motion.button
                onClick={() => navigate('/auth/register')}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-6 py-2 rounded-lg bg-gradient-to-r from-red-500 to-pink-500 text-white font-semibold hover:shadow-lg hover:shadow-red-500/50 transition-all"
              >
                Register
              </motion.button>
            </div>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-6 py-32 text-center relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
            className="inline-block px-4 py-2 rounded-full bg-gradient-to-r from-red-500/10 to-pink-500/10 border border-red-500/30 mb-8"
          >
            <span className="text-red-400 text-sm font-semibold">✨ AI-Powered Emergency Response</span>
          </motion.div>

          <h1 className="text-6xl md:text-8xl font-bold text-white mb-8 leading-tight">
            Save Lives
            <span className="block bg-gradient-to-r from-red-500 via-pink-500 to-orange-500 bg-clip-text text-transparent">
              in Seconds
            </span>
          </h1>

          <p className="text-xl md:text-2xl text-gray-300 mb-12 max-w-3xl mx-auto leading-relaxed">
            RescueAI connects citizens in crisis with verified rescue teams instantly using AI-powered multi-agent orchestration. Every second counts.
          </p>

          {!isAuthenticated && (
            <motion.div
              className="flex gap-4 justify-center flex-wrap mb-20"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
            >
              <motion.button
                variants={itemVariants}
                onClick={() => navigate('/auth/register')}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-8 py-4 rounded-lg bg-gradient-to-r from-red-500 to-pink-500 text-white font-bold text-lg hover:shadow-2xl hover:shadow-red-500/50 transition-all"
              >
                🚀 Get Started Now
              </motion.button>
              <motion.button
                variants={itemVariants}
                onClick={() => navigate('/auth/login')}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-8 py-4 rounded-lg border-2 border-white/20 text-white font-bold text-lg hover:bg-white/5 hover:border-white/40 transition-all"
              >
                🔑 Sign In
              </motion.button>
            </motion.div>
          )}
        </motion.div>
      </section>

      {/* Features */}
      <section className="py-20 relative z-10">
        <div className="max-w-7xl mx-auto px-6">
          <motion.h2
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
            className="text-5xl font-bold text-center text-white mb-20"
          >
            Powerful Features <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-pink-500">Designed for Speed</span>
          </motion.h2>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {features.map((feature, index) => (
              <motion.div
                key={index}
                variants={itemVariants}
                whileHover={{ y: -10 }}
                className="group relative"
              >
                <div className={`absolute inset-0 bg-gradient-to-r ${feature.color} rounded-2xl blur-xl opacity-20 group-hover:opacity-40 transition-all`}></div>
                <div className="relative backdrop-blur-2xl bg-gradient-to-br from-white/10 to-white/5 border border-white/10 group-hover:border-white/20 rounded-2xl p-8 transition-all h-full flex flex-col items-center justify-center text-center">
                  <div className="text-5xl mb-4">{feature.icon}</div>
                  <h3 className="text-xl font-bold text-white mb-3">{feature.title}</h3>
                  <p className="text-gray-300 text-sm leading-relaxed">{feature.description}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 relative z-10">
        <div className="max-w-7xl mx-auto px-6">
          <motion.h2
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
            className="text-5xl font-bold text-center text-white mb-20"
          >
            How It <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-pink-500">Works</span>
          </motion.h2>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            className="grid grid-cols-1 md:grid-cols-4 gap-8"
          >
            {[
              { step: '1', title: 'Report', desc: 'Citizens tap SOS button', icon: '📱' },
              { step: '2', title: 'Analyze', desc: 'AI assesses emergency', icon: '🤖' },
              { step: '3', title: 'Alert', desc: 'Nearest responders notified', icon: '🚑' },
              { step: '4', title: 'Respond', desc: 'Teams coordinate response', icon: '✅' },
            ].map((item, idx) => (
              <motion.div
                key={idx}
                variants={itemVariants}
                className="text-center group"
              >
                <motion.div
                  whileHover={{ scale: 1.1 }}
                  className="text-6xl mb-4 group-hover:animate-bounce"
                >
                  {item.icon}
                </motion.div>
                <div className="text-4xl font-bold bg-gradient-to-r from-red-500 to-pink-500 bg-clip-text text-transparent mb-2">
                  {item.step}
                </div>
                <h3 className="text-2xl font-bold text-white mb-2">{item.title}</h3>
                <p className="text-gray-400">{item.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 relative z-10">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { number: '1000+', label: 'Verified Responders' },
              { number: '50+', label: 'Cities Connected' },
              { number: '<2min', label: 'Average Response Time' },
            ].map((stat, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.2 }}
                className="text-center"
              >
                <div className="text-5xl font-bold bg-gradient-to-r from-red-500 to-pink-500 bg-clip-text text-transparent mb-3">
                  {stat.number}
                </div>
                <p className="text-white text-lg">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 relative z-10">
        <div className="max-w-4xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            className="backdrop-blur-2xl bg-gradient-to-r from-red-500/10 to-pink-500/10 border border-red-500/30 rounded-3xl p-12 text-center"
          >
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
              Ready to Save Lives?
            </h2>
            <p className="text-xl text-gray-300 mb-8">
              Join RescueAI today and be part of the future of emergency response.
            </p>
            {!isAuthenticated && (
              <motion.button
                onClick={() => navigate('/auth/register')}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-8 py-4 rounded-lg bg-gradient-to-r from-red-500 to-pink-500 text-white font-bold text-lg hover:shadow-2xl hover:shadow-red-500/50 transition-all"
              >
                Get Started Now
              </motion.button>
            )}
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 backdrop-blur-2xl bg-slate-950/50 py-12 text-center relative z-10">
        <p className="text-gray-400">
          &copy; 2026 RescueAI. Saving lives through intelligent emergency response.
        </p>
        <p className="text-gray-600 text-sm mt-2">Built with ❤️ for emergency response</p>
      </footer>
    </div>
  );
}
