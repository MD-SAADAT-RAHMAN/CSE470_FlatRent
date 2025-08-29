// Simple test script to verify API endpoints
const axios = require('axios');

const API_BASE = 'http://localhost:5001/api';

async function testAPI() {
    try {
        console.log('Testing API endpoints...\n');

        // Test 1: Get all apartments
        console.log('1. Testing GET /apartments...');
        const apartmentsResponse = await axios.get(`${API_BASE}/apartments`);
        console.log(`✅ Success: Found ${apartmentsResponse.data.length} apartments`);

        if (apartmentsResponse.data.length > 0) {
            const firstApartment = apartmentsResponse.data[0];
            console.log(`   First apartment: ${firstApartment.title} (ID: ${firstApartment._id})`);

            // Test 2: Get specific apartment
            console.log('\n2. Testing GET /apartments/:id...');
            const apartmentResponse = await axios.get(`${API_BASE}/apartments/${firstApartment._id}`);
            console.log(`✅ Success: Retrieved apartment "${apartmentResponse.data.apartment.title}"`);
            console.log(`   Reviews: ${apartmentResponse.data.reviews.length}`);

            // Test 3: Get featured apartments
            console.log('\n3. Testing GET /apartments/featured...');
            const featuredResponse = await axios.get(`${API_BASE}/apartments/featured`);
            console.log(`✅ Success: Found ${featuredResponse.data.length} featured apartments`);

            // Test 4: Get trending apartments
            console.log('\n4. Testing GET /apartments/trending...');
            const trendingResponse = await axios.get(`${API_BASE}/apartments/trending`);
            console.log(`✅ Success: Found ${trendingResponse.data.length} trending apartments`);

        } else {
            console.log('⚠️  No apartments found to test individual apartment endpoint');
        }

        console.log('\n🎉 All tests passed!');

    } catch (error) {
        console.error('❌ Test failed:', error.response?.data || error.message);
        console.error('Status:', error.response?.status);
        console.error('URL:', error.config?.url);
    }
}

testAPI();
