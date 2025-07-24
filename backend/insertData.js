const mongoose = require('mongoose');
const Apartment = require('./models/Apartment');  // Adjust if the path is different

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/flatfinder', { useNewUrlParser: true, useUnifiedTopology: true })
    .then(async () => {
        console.log("Connected to MongoDB");

        // Sample apartments data
        const apartments = [
            {
                title: 'Modern Studio in Dhanmondi',
                location: 'Dhanmondi, Dhaka',
                rent: '৳15,000',
                beds: 1,
                baths: 1,
                size: '450 sq ft',
                image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=400&q=80'
            },
            {
                title: 'Spacious 2BHK in Uttara',
                location: 'Uttara, Dhaka',
                rent: '৳27,000',
                beds: 2,
                baths: 2,
                size: '900 sq ft',
                image: 'https://images.unsplash.com/photo-1464983953574-0892a716854b?auto=format&fit=crop&w=400&q=80'
            },
            {
                title: 'Luxury Apartment in Gulshan',
                location: 'Gulshan, Dhaka',
                rent: '৳65,000',
                beds: 3,
                baths: 3,
                size: '1500 sq ft',
                image: 'https://images.unsplash.com/photo-1449844908441-8829872d2607?auto=format&fit=crop&w=400&q=80'
            }
        ];

        // Filter out apartments with invalid or missing fields
        const validApartments = apartments.filter(apartment =>
            apartment.title && apartment.location && apartment.rent && apartment.beds && apartment.baths && apartment.size && apartment.image
        );

        // Insert sample data
        if (validApartments.length > 0) {
            await Apartment.insertMany(validApartments);
            console.log('Sample apartments inserted');
        } else {
            console.log('No valid apartments to insert.');
        }

        mongoose.disconnect();
    })
    .catch(err => console.error('Error inserting data', err));
