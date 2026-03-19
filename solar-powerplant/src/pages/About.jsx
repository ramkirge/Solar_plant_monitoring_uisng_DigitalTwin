import React from 'react';

const About = () => {
  return (
    <div className="min-h-screen bg-white">
      {/* Header Section */}
      <section className="py-16 bg-gradient-to-r from-green-600 to-blue-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-6">About SolarMonitor</h1>
          <p className="text-xl max-w-3xl mx-auto">
            Revolutionizing solar power plant management through advanced technology and innovative solutions.
          </p>
        </div>
      </section>

      {/* Mission Section */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-6">Our Mission</h2>
              <p className="text-lg text-gray-600 mb-6">
                To empower solar energy providers with cutting-edge monitoring and management tools 
                that optimize performance, reduce downtime, and maximize return on investment.
              </p>
              <p className="text-lg text-gray-600">
                We believe that sustainable energy management should be accessible, efficient, and 
                intelligent. Our platform brings enterprise-grade monitoring capabilities to solar 
                plants of all sizes.
              </p>
            </div>
            <div className="bg-green-50 rounded-lg p-8">
              <h3 className="text-2xl font-semibold text-gray-900 mb-4">Why Choose SolarMonitor?</h3>
              <ul className="space-y-3">
                {[
                  'Real-time performance tracking',
                  'Predictive maintenance alerts',
                  'Multi-plant portfolio management',
                  'Role-based access control',
                  'Comprehensive reporting',
                  '24/7 monitoring capabilities'
                ].map((feature, index) => (
                  <li key={index} className="flex items-center">
                    <svg className="h-5 w-5 text-green-500 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                    </svg>
                    <span className="text-gray-700">{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900">Designed for Every Role</h2>
            <p className="mt-4 text-xl text-gray-600">
              Tailored experiences for different team members
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                role: 'Super Admin',
                description: 'Full system access and user management',
                color: 'bg-purple-100 text-purple-800'
              },
              {
                role: 'Admin',
                description: 'Plant management and maintenance scheduling',
                color: 'bg-blue-100 text-blue-800'
              },
              {
                role: 'Technician',
                description: 'Work assignments and maintenance execution',
                color: 'bg-orange-100 text-orange-800'
              },
              {
                role: 'Operator',
                description: 'Monitoring and viewing plant performance',
                color: 'bg-green-100 text-green-800'
              }
            ].map((item, index) => (
              <div key={index} className="bg-white rounded-lg shadow-md p-6 text-center">
                <div className={`w-12 h-12 ${item.color} rounded-full flex items-center justify-center mx-auto mb-4`}>
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{item.role}</h3>
                <p className="text-gray-600 text-sm">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { number: '500+', label: 'Plants Monitored' },
              { number: '50M+', label: 'KWh Tracked' },
              { number: '99.9%', label: 'Uptime' },
              { number: '24/7', label: 'Support' }
            ].map((stat, index) => (
              <div key={index}>
                <div className="text-3xl md:text-4xl font-bold text-green-600 mb-2">{stat.number}</div>
                <div className="text-gray-600">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;