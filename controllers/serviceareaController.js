import serviceareaModel from "../models/serviceareaModel.js"
import restaurantModel from "../models/restaurantModel.js";
import geolib from "geolib";
import districtCoordinates from "../utilities/districtCoordinates.js";
import axios from 'axios';

const addDeliveryAreaRestaurant = async (req,res) => {
    try {
        const { restaurant_id, district } = req.body;
    
        if (!restaurant_id || !districtCoordinates[district]) {
          return res.status(400).json({ message: "Dữ liệu không hợp lệ" });
        }
    
        const newServiceArea = new serviceareaModel({
          restaurant_id,
          area: {
            type: "Polygon",
            coordinates: [districtCoordinates[district]], // Lấy tọa độ từ danh sách
          },
        });
    
        await newServiceArea.save();
        res.status(201).json({ message: `Thêm khu vực ${district} thành công!`, newServiceArea });
      } catch (error) {
        res.status(500).json({ message: "Lỗi server", error });
      }
}
const checkDeliveryArea = async (req,res) => {
    const { customerLocation, restaurantId } = req.body;

    try {
        const serviceArea = await serviceareaModel.findOne({ restaurant_id: restaurantId });
        if (!serviceArea) {
            return res.status(404).json({ success: false, message: "Không tìm thấy vùng dịch vụ của nhà hàng." });
        }

        const polygon = serviceArea.area.coordinates[0].map(point => ({
            latitude: point[1],
            longitude: point[0]
        }));

        // Kiểm tra xem vị trí khách hàng có nằm trong vùng không
        const isInside = geolib.isPointInPolygon(
            { latitude: customerLocation[1], longitude: customerLocation[0] },
            polygon
        );

        if (!isInside) {
            return res.json({ success: false, message: "Địa chỉ của bạn nằm ngoài vùng dịch vụ." });
        }

        // Tính phí giao hàng
        const restaurant = await restaurantModel.findById(restaurantId);
        if (!restaurant) {
            return res.status(404).json({ success: false, message: "Không tìm thấy nhà hàng." });
        }

        const distance = geolib.getDistance(
            { latitude: customerLocation[1], longitude: customerLocation[0] },
            { latitude: restaurant.location.coordinates[1], longitude: restaurant.location.coordinates[0] }
        ) / 1000; // Đổi sang km

        const deliveryFee = distance * restaurant.delivery_fee_per_km;

        res.json({ success: true, message: "Bạn có thể đặt hàng!", deliveryFee, distance });
    } catch (error) {
        console.error("Lỗi kiểm tra vùng dịch vụ:", error);
        res.status(500).json({ success: false, message: "Lỗi hệ thống." });
    }
}

const getDeliveryArea = async (req,res) => {
    const { restaurantId } = req.params;

    try {
        const serviceArea = await serviceareaModel.findOne({ restaurant_id: restaurantId });
        if (!serviceArea) {
            return res.status(404).json({ success: false, message: "Không tìm thấy vùng dịch vụ." });
        }

        res.json({ success: true, area: serviceArea.area });
    } catch (error) {
        console.error("Lỗi lấy vùng dịch vụ:", error);
        res.status(500).json({ success: false, message: "Lỗi hệ thống." });
    }
}

const getPolygonCenter = (coordinates) => {
    let sumLat = 0, sumLng = 0, count = 0;
    coordinates[0].forEach(point => {
        sumLng += point[0]; // longitude
        sumLat += point[1]; // latitude
        count++;
    });
    return { lat: sumLat / count, lng: sumLng / count };
};

const getDistrictFromCoordinates = async (coordinates) => {
    try {
        const { lat, lng } = getPolygonCenter(coordinates);

        const response = await axios.get(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`);
        const address = response.data.address;

        // Lấy suburb nếu có, nếu không thì dùng county hoặc city_district
        const district = address.suburb || address.county || address.city_district || "Không xác định";
        
        return district;
    } catch (error) {
        console.error("Error", error);
        return "Không xác định";
    }
};

// API danh sách vùng dịch vụ
const listDeliveryArea = async (req, res) => {
    try {
        let serviceAreas = await serviceareaModel.find().populate('restaurant_id');

        for (let area of serviceAreas) {
            area._doc.district = await getDistrictFromCoordinates(area.area.coordinates);
        }

        res.json({ success: true, data: serviceAreas });
    } catch (error) {
        res.json({ success: false, message: "Error fetching service areas" });
    }
};


export {addDeliveryAreaRestaurant,checkDeliveryArea,getDeliveryArea,listDeliveryArea}