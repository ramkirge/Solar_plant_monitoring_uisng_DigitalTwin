// utils/seedData.js
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');

// Load env vars
dotenv.config();

// Import models
const User = require('../models/User');
const Plant = require('../models/Plant');
const Maintenance = require('../models/Maintenance');
const Alert = require("../models/Alert");

const seedData = async () => {
    try {
        // Connect to DB
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to MongoDB');

        // Clear existing data
        await User.deleteMany({});
        await Plant.deleteMany({});
        await Maintenance.deleteMany({});
        console.log('✅ Cleared existing data');

        // Create users
        const users = await User.create([
            {
                username: 'superadmin',
                email: 'superadmin@solarplant.com',
                password: 'admin123',
                role: 'super_admin',
                profile: {
                    first_name: 'System',
                    last_name: 'Administrator'
                },
                employment: {
                    employee_id: 'SA001',
                    department: 'IT',
                    position: 'Super Administrator',
                    hire_date: new Date('2020-01-01'),
                    status: 'active'
                }
            },
            {
                username: 'admin',
                email: 'admin@solarplant.com',
                password: 'admin123',
                role: 'admin',
                profile: {
                    first_name: 'Plant',
                    last_name: 'Manager'
                },
                employment: {
                    employee_id: 'AM001',
                    department: 'Management',
                    position: 'Plant Manager',
                    hire_date: new Date('2021-03-15'),
                    status: 'active'
                }
            },
            {
                username: 'tech1',
                email: 'tech1@solarplant.com',
                password: 'tech123',
                role: 'technician',
                profile: {
                    first_name: 'John',
                    last_name: 'Doe',
                    phone: '+1234567890'
                },
                technician_info: {
                    specialization: ['solar_panels', 'inverters'],
                    certification: ['Solar Technician Certified'],
                    experience_years: 5,
                    contact_number: '+1234567890',
                    availability: 'available',
                    hourly_rate: 35
                },
                employment: {
                    employee_id: 'T001',
                    department: 'Maintenance',
                    position: 'Senior Technician',
                    hire_date: new Date('2022-06-01'),
                    status: 'active'
                }
            },
            {
                username: 'operator1',
                email: 'operator1@solarplant.com',
                password: 'op12345',
                role: 'operator',
                profile: {
                    first_name: 'Jane',
                    last_name: 'Smith'
                },
                employment: {
                    employee_id: 'O001',
                    department: 'Operations',
                    position: 'Plant Operator',
                    hire_date: new Date('2023-01-10'),
                    status: 'active'
                }
            }
        ]);
        console.log('✅ Users created');

        // Create plants
        const plants = await Plant.create([
            {
                name: '50kW Solar Plant',
                code: 'SP50KW',
                description: 'Commercial-scale 50kW solar installation at Techno India NJR',
                location: {
                    address: 'RIICO Industrial Area, Kaladwas',
                    city: 'Udaipur',
                    state: 'Rajasthan',
                    country: 'India',
                    zip_code: '313001',
                    coordinates: {
                        latitude: 24.5176,
                        longitude: 73.7516
                    }
                },
                specifications: {
                    capacity: 50,
                    technology: 'monocrystalline',
                    panel_count: 170,
                    inverter_count: 2,
                    installation_date: new Date('2023-05-15'),
                    commissioning_date: new Date('2023-06-01'),
                    expected_lifetime: 25,
                    efficiency: 18.5
                },
                financial: {
                    total_investment: 2500000,
                    maintenance_budget: 50000,
                    tariff_rate: 6.74,
                    expected_roi: 8.5
                },
                operational: {
                    status: 'operational',
                    last_maintenance: new Date('2024-01-15'),
                    next_maintenance: new Date('2024-02-15'),
                    uptime_percentage: 98.5,
                    performance_ratio: 85.2
                },
                contacts: {
                    site_manager: {
                        name: 'Raj Kumar',
                        phone: '+919876543210',
                        email: 'manager@technonjr.com'
                    }
                },
                created_by: users[1]._id // admin user
            },
            {
                name: 'DIY Educational Plant',
                code: 'DIY5V',
                description: 'Small-scale educational demonstration unit',
                location: {
                    address: 'Campus Building',
                    city: 'Delhi',
                    state: 'Delhi',
                    country: 'India',
                    zip_code: '110001'
                },
                specifications: {
                    capacity: 0.005, // 5V DC
                    technology: 'polycrystalline',
                    panel_count: 1,
                    inverter_count: 0,
                    installation_date: new Date('2023-08-01'),
                    commissioning_date: new Date('2023-08-01')
                },
                operational: {
                    status: 'operational'
                },
                created_by: users[1]._id // admin user
            }
        ]);
        console.log('✅ Plants created');

        // Create maintenance records
        // Create maintenance records
        const maintenances = await Maintenance.create([

            {
                title: 'Routine Panel Cleaning - Array 1',
                description: 'Scheduled cleaning of solar panels to maintain optimal efficiency',
                equipment_type: 'solar_panel',
                equipment_id: 'A1-ALL',
                plant_id: 'SP50KW',
                maintenance_type: 'preventive',
                priority: 'medium',
                category: 'cleaning',
                scheduled_date: new Date('2024-02-01'),
                estimated_duration: 4,
                status: 'completed',
                assigned_technician: users[2]._id, // technician
                performed_by: users[2]._id,
                completed_date: new Date('2024-02-01'),
                actual_duration: 3.5,
                estimated_cost: 2000,
                actual_cost: 1800,
                work_performed: 'Cleaned all panels in Array 1 with deionized water and soft brushes',
                issues_found: 'Minor dust accumulation on panels 12-15',
                recommendations: 'Continue with quarterly cleaning schedule',
                safety_checks: [
                    {
                        check_name: 'Electrical Isolation',
                        status: 'passed',
                        notes: 'System properly isolated before work',
                        checked_by: users[2]._id,
                        checked_at: new Date('2024-02-01')
                    }
                ],
                created_by: users[1]._id // admin
            },
            {
                title: 'Inverter Firmware Update - INVT-1',
                description: 'Update inverter firmware to latest version for improved performance monitoring',
                equipment_type: 'inverter',
                equipment_id: 'INVT-1',
                plant_id: 'SP50KW',
                maintenance_type: 'upgrade',
                priority: 'high',
                category: 'software',
                scheduled_date: new Date('2024-02-15'),
                estimated_duration: 2,
                status: 'scheduled',
                assigned_technician: users[2]._id, // technician
                estimated_cost: 500,
                created_by: users[1]._id // admin
            }
        ]);
        console.log('✅ Maintenance records created');


        // In utils/seedData.js, add this after creating maintenance records:

        // Create sample alerts
        await Alert.create([
            {
                title: 'High Temperature Alert - Inverter 1',
                description: 'Inverter temperature has exceeded safe operating limits',
                type: 'performance',
                sub_type: 'temperature_high',
                severity: 'error',
                source: {
                    system: 'monitoring_system',
                    component: 'inverter',
                    equipment_id: 'INVT-1',
                    equipment_type: 'inverter',
                    plant_id: 'SP50KW'
                },
                status: 'active',
                threshold: {
                    parameter: 'temperature',
                    operator: '>',
                    value: 60,
                    unit: '°C'
                },
                current_values: {
                    value: 65,
                    unit: '°C',
                    timestamp: new Date()
                },
                assigned_to: users[2]._id, // technician
                created_by: users[0]._id // super admin
            },
            {
                title: 'Panel Efficiency Drop - Array 2',
                description: 'Multiple panels in Array 2 showing efficiency below 15%',
                type: 'performance',
                sub_type: 'efficiency_drop',
                severity: 'warning',
                source: {
                    system: 'monitoring_system',
                    component: 'solar_panel',
                    equipment_id: 'A2-ALL',
                    equipment_type: 'solar_panel',
                    plant_id: 'SP50KW'
                },
                status: 'acknowledged',
                threshold: {
                    parameter: 'efficiency',
                    operator: '<',
                    value: 15,
                    unit: '%'
                },
                current_values: {
                    value: 12.5,
                    unit: '%',
                    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000) // 2 hours ago
                },
                acknowledged_by: users[1]._id, // admin
                acknowledged_at: new Date(Date.now() - 1 * 60 * 60 * 1000), // 1 hour ago
                assigned_to: users[2]._id, // technician
                created_by: users[0]._id // super admin
            },
            {
                title: 'Preventive Maintenance Due - Monthly Check',
                description: 'Monthly system inspection and performance verification is due',
                type: 'maintenance',
                sub_type: 'preventive_due',
                severity: 'info',
                source: {
                    system: 'scheduled_check',
                    component: 'system',
                    equipment_id: 'SYSTEM',
                    equipment_type: 'system',
                    plant_id: 'SP50KW'
                },
                status: 'active',
                auto_resolve: true,
                related_maintenance: maintenances[0]._id, // Reference to maintenance record
                created_by: users[0]._id // super admin
            },
            {
                title: 'Communication Loss - Weather Station',
                description: 'Weather station data not received for more than 15 minutes',
                type: 'system',
                sub_type: 'communication_loss',
                severity: 'critical',
                source: {
                    system: 'monitoring_system',
                    component: 'weather_station',
                    equipment_id: 'WS-01',
                    equipment_type: 'sensor',
                    plant_id: 'SP50KW'
                },
                status: 'resolved',
                threshold: {
                    parameter: 'communication_gap',
                    operator: '>',
                    value: 15,
                    unit: 'minutes'
                },
                current_values: {
                    value: 25,
                    unit: 'minutes',
                    timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000) // 4 hours ago
                },
                resolved_by: users[2]._id, // technician
                resolved_at: new Date(Date.now() - 3 * 60 * 60 * 1000), // 3 hours ago
                resolution_notes: 'Restarted weather station communication module',
                action_taken: 'Performed hardware reset and verified data flow',
                created_by: users[0]._id // super admin
            }
        ]);
        console.log('✅ Alert records created');

        console.log('\n🎉 Database seeded successfully!');
        console.log('\n📋 Sample Data Created:');
        console.log('   👥 4 Users (superadmin, admin, technician, operator)');
        console.log('   🏭 2 Plants (50kW Commercial, DIY Educational)');
        console.log('   🛠️  2 Maintenance Records');
        
        console.log('\n🔑 Default Login Credentials:');
        console.log('   Super Admin: superadmin@solarplant.com / admin123');
        console.log('   Admin: admin@solarplant.com / admin123');
        console.log('   Technician: tech1@solarplant.com / tech123');
        console.log('   Operator: operator1@solarplant.com / op123');

        process.exit(0);
    } catch (error) {
        console.error('❌ Seeding error:', error);
        process.exit(1);
    }
};

seedData();