
import prisma from "../config/prisma.js";

// 1. เพิ่มรายการอาหาร
export const createMeal = async (req, res) => {
  try {
    const userID = req.user.userID;
    const { mealName, calories, mealDate } = req.body;

    if (
      typeof mealName !== "string" ||
      !mealName.trim() ||
      calories === undefined
    ) {
      return res.status(400).json({
        message: "กรุณากรอกชื่ออาหารและแคลอรี่"
      });
    }

    const calorieValue = Number(calories);

    if (!Number.isFinite(calorieValue) || calorieValue < 0) {
      return res.status(400).json({
        message: "จำนวนแคลอรี่ไม่ถูกต้อง"
      });
    }

    const date = mealDate === undefined
      ? new Date()
      : new Date(mealDate);

    if (Number.isNaN(date.getTime())) {
      return res.status(400).json({
        message: "วันที่รับประทานไม่ถูกต้อง"
      });
    }

    const meal = await prisma.meal.create({
      data: {
        userID,
        mealName: mealName.trim(),
        calories: calorieValue,
        mealDate: date
      }
    });

    return res.status(201).json({
      message: "บันทึกอาหารสำเร็จ",
      data: meal
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "ไม่สามารถบันทึกอาหารได้"
    });
  }
};


// 2. ดึงรายการอาหารทั้งหมดของตัวเอง
export const getMeals = async (req, res) => {
  try {
    const userID = req.user.userID;

    const meals = await prisma.meal.findMany({
      where: { userID },
      orderBy: {
        mealDate: "desc"
      }
    });

    return res.status(200).json({
      message: "ดึงรายการอาหารสำเร็จ",
      data: meals
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "ไม่สามารถดึงรายการอาหารได้"
    });
  }
};


// 3. ดึงรายการอาหารตาม ID
export const getMealById = async (req, res) => {
  try {
    const userID = req.user.userID;
    const mealID = Number(req.params.id);

    if (!Number.isInteger(mealID) || mealID <= 0) {
      return res.status(400).json({
        message: "รหัสรายการอาหารไม่ถูกต้อง"
      });
    }

    const meal = await prisma.meal.findFirst({
      where: {
        mealID,
        userID
      }
    });

    if (!meal) {
      return res.status(404).json({
        message: "ไม่พบรายการอาหาร"
      });
    }

    return res.status(200).json({
      message: "ดึงข้อมูลอาหารสำเร็จ",
      data: meal
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "ไม่สามารถดึงข้อมูลอาหารได้"
    });
  }
};


// 4. แก้ไขรายการอาหาร
export const updateMeal = async (req, res) => {
  try {
    const userID = req.user.userID;
    const mealID = Number(req.params.id);
    const { mealName, calories, mealDate } = req.body;

    if (!Number.isInteger(mealID) || mealID <= 0) {
      return res.status(400).json({
        message: "รหัสรายการอาหารไม่ถูกต้อง"
      });
    }

    const data = {};

    if (mealName !== undefined) {
      if (typeof mealName !== "string" || !mealName.trim()) {
        return res.status(400).json({
          message: "ชื่ออาหารไม่ถูกต้อง"
        });
      }
      data.mealName = mealName.trim();
    }

    if (calories !== undefined) {
      const calorieValue = Number(calories);

      if (!Number.isFinite(calorieValue) || calorieValue < 0) {
        return res.status(400).json({
          message: "จำนวนแคลอรี่ไม่ถูกต้อง"
        });
      }

      data.calories = calorieValue;
    }

    if (mealDate !== undefined) {
      const date = new Date(mealDate);

      if (Number.isNaN(date.getTime())) {
        return res.status(400).json({
          message: "วันที่รับประทานไม่ถูกต้อง"
        });
      }

      data.mealDate = date;
    }

    if (Object.keys(data).length === 0) {
      return res.status(400).json({
        message: "กรุณาระบุข้อมูลที่ต้องการแก้ไข"
      });
    }

    // ตรวจสอบว่าเป็นรายการของผู้ใช้คนนี้
    const existing = await prisma.meal.findFirst({
      where: { mealID, userID }
    });

    if (!existing) {
      return res.status(404).json({
        message: "ไม่พบรายการอาหาร"
      });
    }

    const meal = await prisma.meal.update({
      where: { mealID },
      data
    });

    return res.status(200).json({
      message: "แก้ไขรายการอาหารสำเร็จ",
      data: meal
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "ไม่สามารถแก้ไขรายการอาหารได้"
    });
  }
};


// 5. ลบรายการอาหาร
export const deleteMeal = async (req, res) => {
  try {
    const userID = req.user.userID;
    const mealID = Number(req.params.id);

    if (!Number.isInteger(mealID) || mealID <= 0) {
      return res.status(400).json({
        message: "รหัสรายการอาหารไม่ถูกต้อง"
      });
    }

    const existing = await prisma.meal.findFirst({
      where: { mealID, userID }
    });

    if (!existing) {
      return res.status(404).json({
        message: "ไม่พบรายการอาหาร"
      });
    }

    await prisma.meal.delete({
      where: { mealID }
    });

    return res.status(200).json({
      message: "ลบรายการอาหารสำเร็จ"
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "ไม่สามารถลบรายการอาหารได้"
    });
  }
};


// 6. สรุปแคลอรี่ของวันนี้
export const getTodayCalories = async (req, res) => {
  try {
    const userID = req.user.userID;

    // ใช้วันที่ตามเขตเวลาไทย
    const now = new Date();
    const thailandDate = new Date(
      now.toLocaleString("en-US", { timeZone: "Asia/Bangkok" })
    );

    const start = new Date(thailandDate);
    start.setHours(0, 0, 0, 0);

    const end = new Date(thailandDate);
    end.setHours(24, 0, 0, 0);

    const result = await prisma.meal.aggregate({
      where: {
        userID,
        mealDate: {
          gte: start,
          lt: end
        }
      },
      _sum: {
        calories: true
      },
      _count: {
        mealID: true
      }
    });

    return res.status(200).json({
      message: "สรุปแคลอรี่วันนี้สำเร็จ",
      data: {
        totalCalories: result._sum.calories || 0,
        totalMeals: result._count.mealID
      }
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "ไม่สามารถสรุปแคลอรี่ได้"
    });
  }
};
