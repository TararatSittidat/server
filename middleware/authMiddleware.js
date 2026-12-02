
import prisma from "../config/prisma.js";
import jwt from "jsonwebtoken";

// ตรวจสอบ Token
export const authCheck = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith("Bearer ")) {
      return res.status(401).json({
        message: "กรุณาเข้าสู่ระบบ"
      });
    }

    if (!process.env.JWT_SECRET) {
      console.error("JWT_SECRET is missing");

      return res.status(500).json({
        message: "ระบบยังไม่ได้ตั้งค่า JWT_SECRET"
      });
    }

    const token = authHeader.slice(7);

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET,
      { algorithms: ["HS256"] }
    );

    if (
      typeof decoded !== "object" ||
      !Number.isInteger(decoded.userID)
    ) {
      return res.status(401).json({
        message: "Token ไม่ถูกต้อง"
      });
    }

    req.user = decoded;

    return next();

  } catch (error) {
    return res.status(401).json({
      message: "Token ไม่ถูกต้องหรือหมดอายุ"
    });
  }
};


// ตรวจสอบสิทธิ์ Admin
export const adminCheck = async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: {
        userID: req.user.userID
      },
      select: {
        role: true,
        admin: {
          select: {
            adminID: true
          }
        }
      }
    });

    if (!user || user.role !== "admin" || !user.admin) {
      return res.status(403).json({
        message: "คุณไม่มีสิทธิ์เข้าถึงส่วน Admin"
      });
    }

    req.admin = user.admin;

    return next();

  } catch (error) {
    console.error("Admin Check Error:", error);

    return res.status(500).json({
      message: "ไม่สามารถตรวจสอบสิทธิ์ Admin ได้"
    });
  }
};


// ตรวจสอบสิทธิ์ Seller
export const sellerCheck = async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: {
        userID: req.user.userID
      },
      select: {
        role: true,
        seller: {
          select: {
            sellerID: true,
            shopName: true
          }
        }
      }
    });

    if (!user || user.role !== "seller" || !user.seller) {
      return res.status(403).json({
        message: "คุณไม่มีสิทธิ์เข้าถึงส่วน Seller"
      });
    }

    req.seller = user.seller;

    return next();

  } catch (error) {
    console.error("Seller Check Error:", error);

    return res.status(500).json({
      message: "ไม่สามารถตรวจสอบสิทธิ์ Seller ได้"
    });
  }
};
