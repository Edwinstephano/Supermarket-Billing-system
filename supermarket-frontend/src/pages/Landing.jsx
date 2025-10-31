import { useNavigate, Link } from 'react-router-dom'
import PublicUserDashboard from './PublicUserDashboard'
import logo from '../assets/logo.png'

const Landing = () => {
  const navigate = useNavigate()

  const requireLogin = (message = 'Please sign in before proceeding') => {
    alert(message)
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Public Navbar */}
      <nav className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
           <img src={logo} alt="Logo" className="w-12 h-20 object-contain" />
            <span className="text-2xl font-extrabold text-slate-700">Luxora Mart</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="px-4 py-2 rounded-md border border-slate-300 text-slate-700 hover:bg-slate-50"
            >
              Login
            </Link>
            <Link
              to="/register"
              className="px-4 py-2 rounded-md bg-slate-800 text-white hover:bg-slate-700"
            >
              Sign up
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <header className="bg-gradient-to-r from-emerald-50 to-teal-50 border-b">
        <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col md:flex-row items-center gap-8">
          <div className="flex-1">
            <h1 className="text-3xl md:text-4xl font-extrabold text-slate-800">Your daily groceries, delivered fresh</h1>
            <p className="mt-3 text-slate-600">Browse a wide range of products across categories. Add to cart and checkout in minutes.</p>
            <div className="mt-6 flex gap-3">
              <button onClick={() => requireLogin()} className="px-5 py-3 rounded-md bg-slate-800 text-white hover:bg-slate-700">Start Shopping</button>
              <Link to="/register" className="px-5 py-3 rounded-md border border-slate-300 text-slate-700 hover:bg-white">Create an account</Link>
            </div>
          </div>
          <div className="flex-1 w-full">

          </div>
        </div>
      </header>

      {/* Public User Dashboard on Landing */}
      <section className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <PublicUserDashboard />
      </section>

      <footer className="border-t bg-white">
        <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-6 text-sm text-slate-500 flex flex-col sm:flex-row gap-2 sm:gap-0 items-center justify-between">
          <span>© {new Date().getFullYear()} Luxora Mart</span>
          <div className="flex gap-4">
            <a className="hover:text-slate-800" href="#">About</a>
            <a className="hover:text-slate-800" href="#">Contact</a>
            <a className="hover:text-slate-800" href="#">Privacy</a>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default Landing
