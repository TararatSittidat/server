
import prisma from "../config/prisma.js";

// 1. เพิ่มรายการออกกำลังกาย
export const createExercise = async (req, res) => {
  try {
    const userID = req.user.userID;
    const { exerciseName, duration, exerciseDate } = req.body;

    if (
      typeof exerciseName !== "string" ||
      !exerciseName.trim() ||
      duration === undefined
    ) {
      return res.status(400).json({
        message: "กรุณากรอกชื่อกิจกรรมและระยะเวลา"
      });
    }

    const durationValue = Number(duration);

    if (
      !Number.isInteger(durationValue) ||
      durationValue <= 0
    ) {
      return res.status(400).json({
        message: "ระยะเวลาต้องเป็นจำนวนนาทีที่มากกว่า 0"
      });
    }

    const date = exerciseDate === undefined
      ? new Date()
      : new Date(exerciseDate);

    if (Number.isNaN(date.getTime())) {
      return res.status(400).json({
        message: "วันที่ออกกำลังกายไม่ถูกต้อง"
      });
    }

    const exercise = await prisma.exercise.create({
      data: {
        userID,
        exerciseName: exerciseName.trim(),
        duration: durationValue,
        exerciseDate: date
      }
    });

    return res.status(201).json({
      message: "บันทึกการออกกำลังกายสำเร็จ",
      data: exercise
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "ไม่สามารถบันทึกการออกกำลังกายได้"
    });
  }
};


// 2. ดึงรายการออกกำลังกายทั้งหมดของตัวเอง
export const getExercises = async (req, res) => {
  try {
    const userID = req.user.userID;

    const exercises = await prisma.exercise.findMany({
      where: { userID },
      orderBy: {
        exerciseDate: "desc"
      }
    });

    return res.status(200).json({
      message: "ดึงประวัติการออกกำลังกายสำเร็จ",
      data: exercises
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "ไม่สามารถดึงประวัติได้"
    });
  }
};


// 3. ดึงรายการออกกำลังกายตาม ID
export const getExerciseById = async (req, res) => {
  try {
    const userID = req.user.userID;
    const exercisesID = Number(req.params.id);

    if (!Number.isInteger(exercisesID) || exercisesID <= 0) {
      return res.status(400).json({
        message: "รหัสรายการไม่ถูกต้อง"
      });
    }

    const exercise = await prisma.exercise.findFirst({
      where: {
        exercisesID,
        userID
      }
    });

    if (!exercise) {
      return res.status(404).json({
        message: "ไม่พบรายการออกกำลังกาย"
      });
    }

    return res.status(200).json({
      message: "ดึงข้อมูลสำเร็จ",
      data: exercise
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "ไม่สามารถดึงข้อมูลได้"
    });
  }
};


// 4. แก้ไขรายการออกกำลังกาย
export const updateExercise = async (req, res) => {
  try {
    const userID = req.user.userID;
    const exercisesID = Number(req.params.id);

    const { exerciseName, duration, exerciseDate } = req.body;

    if (!Number.isInteger(exercisesID) || exercisesID <= 0) {
      return res.status(400).json({
        message: "รหัสรายการไม่ถูกต้อง"
      });
    }

    const data = {};

    if (exerciseName !== undefined) {
      if (
        typeof exerciseName !== "string" ||
        !exerciseName.trim()
      ) {
        return res.status(400).json({
          message: "ชื่อกิจกรรมไม่ถูกต้อง"
        });
      }

      data.exerciseName = exerciseName.trim();
    }

    if (duration !== undefined) {
      const durationValue = Number(duration);

      if (
        !Number.isInteger(durationValue) ||
        durationValue <= 0
      ) {
        return res.status(400).json({
          message: "ระยะเวลาไม่ถูกต้อง"
        });
      }

      data.duration = durationValue;
    }

    if (exerciseDate !== undefined) {
      const date = new Date(exerciseDate);

      if (Number.isNaN(date.getTime())) {
        return res.status(400).json({
          message: "วันที่ไม่ถูกต้อง"
        });
      }

      data.exerciseDate = date;
    }

    if (Object.keys(data).length === 0) {
      return res.status(400).json({
        message: "กรุณาระบุข้อมูลที่ต้องการแก้ไข"
      });
    }

    const existing = await prisma.exercise.findFirst({
      where: { exercisesID, userID }
    });

    if (!existing) {
      return res.status(404).json({
        message: "ไม่พบรายการออกกำลังกาย"
      });
    }

    const exercise = await prisma.exercise.update({
      where: { exercisesID },
      data
    });

    return res.status(200).json({
      message: "แก้ไขรายการสำเร็จ",
      data: exercise
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "ไม่สามารถแก้ไขรายการได้"
    });
  }
};


// 5. ลบรายการออกกำลังกาย
export const deleteExercise = async (req, res) => {
  try {
    const userID = req.user.userID;
    const exercisesID = Number(req.params.id);

    if (!Number.isInteger(exercisesID) || exercisesID <= 0) {
      return res.status(400).json({
        message: "รหัสรายการไม่ถูกต้อง"
      });
    }

    const existing = await prisma.exercise.findFirst({
      where: { exercisesID, userID }
    });

    if (!existing) {
      return res.status(404).json({
        message: "ไม่พบรายการออกกำลังกาย"
      });
    }

    await prisma.exercise.delete({
      where: { exercisesID }
    });

    return res.status(200).json({
      message: "ลบรายการออกกำลังกายสำเร็จ"
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "ไม่สามารถลบรายการได้"
    });
  }
};


// 6. สรุประยะเวลาออกกำลังกายวันนี้
export const getTodayExerciseSummary = async (req, res) => {
  try {
    const userID = req.user.userID;

    // คำนวณขอบเขตวันตามเวลาไทย
    const now = new Date();
    const thailandDate = new Date(
      now.toLocaleString("en-US", {
        timeZone: "Asia/Bangkok"
      })
    );

    const start = new Date(thailandDate);
    start.setHours(0, 0, 0, 0);

    const end = new Date(thailandDate);
    end.setHours(24, 0, 0, 0);

    const result = await prisma.exercise.aggregate({
      where: {
        userID,
        exerciseDate: {
          gte: start,
          lt: end
        }
      },
      _sum: {
        duration: true
      },
      _count: {
        exercisesID: true
      }
    });

    return res.status(200).json({
      message: "สรุปการออกกำลังกายวันนี้สำเร็จ",
      data: {
        totalDuration: result._sum.duration || 0,
        totalExercises: result._count.exercisesID
      }
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      message: "ไม่สามารถสรุปข้อมูลได้"
    });
  }
};
