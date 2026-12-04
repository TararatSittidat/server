
import prisma from "../config/prisma.js";

// 1. เพิ่มข้อมูลสุขภาพ
export const createHealthProfile = async (req, res) => {
  try {
    const userID = req.user.userID;
    const { age, height, activityLevel } = req.body;

    // ตรวจสอบข้อมูล
    if (
      age === undefined ||
      height === undefined ||
      !activityLevel
    ) {
      return res.status(400).json({
        message: "กรุณากรอกอายุ ส่วนสูง และระดับกิจกรรม"
      });
    }

    if (
      !Number.isInteger(Number(age)) ||
      Number(age) <= 0 ||
      !Number.isFinite(Number(height)) ||
      Number(height) <= 0
    ) {
      return res.status(400).json({
        message: "อายุหรือส่วนสูงไม่ถูกต้อง"
      });
    }

    const allowedLevels = [
      "low",
      "moderate",
      "high"
    ];

    if (!allowedLevels.includes(activityLevel)) {
      return res.status(400).json({
        message: "ระดับกิจกรรมไม่ถูกต้อง"
      });
    }

    // ตรวจสอบว่ามีข้อมูลอยู่แล้วหรือไม่
    const existing = await prisma.health_Profile.findUnique({
      where: { userID }
    });

    if (existing) {
      return res.status(409).json({
        message: "คุณมีข้อมูลสุขภาพอยู่แล้ว กรุณาใช้ API แก้ไขข้อมูล"
      });
    }

    const health = await prisma.health_Profile.create({
      data: {
        userID,
        age: Number(age),
        height: Number(height),
        activityLevel
      }
    });

    return res.status(201).json({
      message: "เพิ่มข้อมูลสุขภาพสำเร็จ",
      data: health
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "ไม่สามารถเพิ่มข้อมูลสุขภาพได้"
    });
  }
};


// 2. ดึงข้อมูลสุขภาพของตัวเอง
export const getHealthProfile = async (req, res) => {
  try {
    const userID = req.user.userID;

    const health = await prisma.health_Profile.findUnique({
      where: { userID },
      select: {
        healthID: true,
        userID: true,
        age: true,
        height: true,
        activityLevel: true
      }
    });

    if (!health) {
      return res.status(404).json({
        message: "ยังไม่มีข้อมูลสุขภาพ"
      });
    }

    return res.status(200).json({
      message: "ดึงข้อมูลสุขภาพสำเร็จ",
      data: health
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "ไม่สามารถดึงข้อมูลสุขภาพได้"
    });
  }
};


// 3. แก้ไขข้อมูลสุขภาพ
export const updateHealthProfile = async (req, res) => {
  try {
    const userID = req.user.userID;
    const { age, height, activityLevel } = req.body;

    const data = {};

    if (age !== undefined) {
      if (!Number.isInteger(Number(age)) || Number(age) <= 0) {
        return res.status(400).json({
          message: "อายุไม่ถูกต้อง"
        });
      }
      data.age = Number(age);
    }

    if (height !== undefined) {
      if (!Number.isFinite(Number(height)) || Number(height) <= 0) {
        return res.status(400).json({
          message: "ส่วนสูงไม่ถูกต้อง"
        });
      }
      data.height = Number(height);
    }

    if (activityLevel !== undefined) {
      const allowedLevels = ["low", "moderate", "high"];

      if (!allowedLevels.includes(activityLevel)) {
        return res.status(400).json({
          message: "ระดับกิจกรรมไม่ถูกต้อง"
        });
      }

      data.activityLevel = activityLevel;
    }

    if (Object.keys(data).length === 0) {
      return res.status(400).json({
        message: "กรุณาระบุข้อมูลที่ต้องการแก้ไข"
      });
    }

    const health = await prisma.health_Profile.update({
      where: { userID },
      data,
      select: {
        healthID: true,
        userID: true,
        age: true,
        height: true,
        activityLevel: true
      }
    });

    return res.status(200).json({
      message: "แก้ไขข้อมูลสุขภาพสำเร็จ",
      data: health
    });

  } catch (error) {
    console.error(error);

    if (error.code === "P2025") {
      return res.status(404).json({
        message: "ไม่พบข้อมูลสุขภาพ กรุณาเพิ่มข้อมูลก่อน"
      });
    }

    return res.status(500).json({
      message: "ไม่สามารถแก้ไขข้อมูลสุขภาพได้"
    });
  }
};


// 4. ลบข้อมูลสุขภาพ
export const deleteHealthProfile = async (req, res) => {
  try {
    const userID = req.user.userID;

    await prisma.health_Profile.delete({
      where: { userID }
    });

    return res.status(200).json({
      message: "ลบข้อมูลสุขภาพสำเร็จ"
    });

  } catch (error) {
    console.error(error);

    if (error.code === "P2025") {
      return res.status(404).json({
        message: "ไม่พบข้อมูลสุขภาพ"
      });
    }

    return res.status(500).json({
      message: "ไม่สามารถลบข้อมูลสุขภาพได้"
    });
  }
};
