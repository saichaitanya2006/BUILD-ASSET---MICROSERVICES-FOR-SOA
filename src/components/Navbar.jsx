
import { Link } from 'react-router-dom'

function Navbar() {
  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark px-3">
      <Link className="navbar-brand fw-bold text-warning" to="/">
        BuildAsset
      </Link>

      <button
        className="navbar-toggler"
        type="button"
        data-bs-toggle="collapse"
        data-bs-target="#navMenu"
      >
        <span className="navbar-toggler-icon"></span>
      </button>

      <div className="collapse navbar-collapse" id="navMenu">
        <ul className="navbar-nav ms-auto">
          <li className="nav-item">
            <Link className="nav-link" to="/">Home</Link>
          </li>

          <li className="nav-item">
            <Link className="nav-link" to="/equipment">Equipment</Link>
          </li>

          <li className="nav-item">
            <Link className="nav-link" to="/rentals">Rentals</Link>
          </li>

          <li className="nav-item">
            <Link className="nav-link" to="/dispatch">Dispatch</Link>
          </li>

          <li className="nav-item">
            <Link className="nav-link" to="/payments">Payments</Link>
          </li>

          <li className="nav-item">
            <Link className="nav-link" to="/notifications">Notifications</Link>
          </li>

          <li className="nav-item">
            <Link className="nav-link" to="/login">Login</Link>
          </li>

          <li className="nav-item">
            <Link className="nav-link" to="/register">Register</Link>
          </li>
        </ul>
      </div>
    </nav>
  )
}

export default Navbar
