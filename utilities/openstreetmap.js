import axios from "axios"

const getLocation = async (address) => {
    try {
        const geocodeUrl = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(address)}&format=json&limit=1&addressdetails=1`;
        const response = await axios.get(geocodeUrl);

        if (!response.data || response.data.length === 0) {
            throw new Error("Không tìm thấy địa chỉ.");
        }

        const locationData = response.data[0];


        // Lấy tọa độ chính xác nhất có thể
        const lat = parseFloat(locationData.lat);
        const lon = parseFloat(locationData.lon);

        return [lon, lat]; // GeoJSON format
    } catch (error) {
        console.error("Lỗi khi lấy tọa độ:", error.message);
        return null;
    }
};

export {getLocation}