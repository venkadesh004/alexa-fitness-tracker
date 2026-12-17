import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { UserContext } from '../common/user-context';
import { Workout, WorkoutDocument } from '../workouts/schemas/workout.schema';
import { Cardio, CardioDocument } from '../cardio/schemas/cardio.schema';
import { Grip, GripDocument } from '../grip/schemas/grip.schema';
import { BodyMetric, BodyMetricDocument } from '../metrics/schemas/body-metric.schema';

@Injectable()
export class ReportsService {
  constructor(
    @InjectModel(Workout.name) private workouts: Model<WorkoutDocument>,
    @InjectModel(Cardio.name) private cardio: Model<CardioDocument>,
    @InjectModel(Grip.name) private grip: Model<GripDocument>,
    @InjectModel(BodyMetric.name) private metrics: Model<BodyMetricDocument>,
    private user: UserContext,
  ) {}

  private range(date?: string, days = 1) {
    const indiaDate = date ?? new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());
    const end = new Date(`${indiaDate}T23:59:59.999+05:30`);
    const start = new Date(`${indiaDate}T00:00:00.000+05:30`);
    start.setUTCDate(start.getUTCDate() - (days - 1));
    return { start, end };
  }

  async summary(date?: string, days = 1) {
    const { start, end } = this.range(date, days);
    const filter = { userId: this.user.userId, performedAt: { $gte: start, $lte: end } };
    const [workouts, cardio, grip, latestWeight] = await Promise.all([
      this.workouts.find(filter).lean(),
      this.cardio.find(filter).lean(),
      this.grip.find(filter).lean(),
      this.metrics.findOne({ userId: this.user.userId }).sort({ measuredAt: -1 }).lean(),
    ]);

    const exerciseCount = workouts.length;
    const totalRepetitions = workouts.reduce((sum, w) => sum + w.sets * w.repetitions, 0);
    const cardioMinutes = cardio.reduce((sum, c) => sum + c.durationMinutes, 0);
    const gripRepetitions = grip.reduce((sum, g) => sum + g.sets * g.repetitions, 0);
    const heightCm = latestWeight?.heightCm ?? this.user.defaultHeightCm;
    const bmi = latestWeight ? Number((latestWeight.weightKg / Math.pow(heightCm / 100, 2)).toFixed(1)) : null;

    return {
      period: { from: start, to: end },
      totals: { exerciseEntries: exerciseCount, exerciseRepetitions: totalRepetitions, cardioSessions: cardio.length, cardioMinutes, gripRepetitions },
      latestBodyMetric: latestWeight ? { weightKg: latestWeight.weightKg, bmi } : null,
    };
  }

  daily(date?: string) { return this.summary(date, 1); }
  weekly(date?: string) { return this.summary(date, 7); }
}
