
import { Link } from 'react-router-dom'

function Home() {
  return (
    <div className="home-hero">
      <div className="container py-5">
        <div className="hero-content">
          <span className="badge bg-warning text-dark mb-3">
            CONSTRUCTION EQUIPMENT RENTALS
          </span>

          <h1 className="display-3 fw-bold">
            BuildAsset
          </h1>

          <h2 className="display-6">
            Build Bigger. Rent Smarter.
          </h2>

          <p className="lead mt-3">
            Find, rent and manage construction equipment
            with a smarter rental platform.
          </p>

          <Link to="/equipment" className="btn btn-warning btn-lg mt-3">
            Explore Equipment
          </Link>

          <Link to="/register" className="btn btn-outline-light btn-lg mt-3 ms-3">
            Join BuildAsset
          </Link>
        </div>
      </div>
    </div>
  )
}

export default Home
