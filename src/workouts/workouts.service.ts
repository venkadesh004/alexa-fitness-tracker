import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { UserContext } from '../common/user-context';
import { parseDateRange, utcDayRange } from '../common/date-range';
import { CreateWorkoutDto } from './dto/create-workout.dto';
import { Workout, WorkoutDocument } from './schemas/workout.schema';

@Injectable()
export class WorkoutsService {
  constructor(
    @InjectModel(Workout.name) private readonly model: Model<WorkoutDocument>,
    private readonly user: UserContext,
  ) {}

  async create(dto: CreateWorkoutDto) {
    const record = await this.model.create({
      ...dto,
      userId: this.user.userId,
      performedAt: dto.performedAt ? new Date(dto.performedAt) : new Date(),
    });
    return {
      id: record._id,
      exercise: record.exercise,
      pillar: record.pillar,
      sets: record.sets,
      repetitions: record.repetitions,
      totalRepetitions: record.sets * record.repetitions,
      performedAt: record.performedAt,
    };
  }

  async findAll(from?: string, to?: string) {
    const { start, end } = parseDateRange(from, to);
    const filter: Record<string, any> = { userId: this.user.userId };
    if (start || end) filter.performedAt = {
      ...(start ? { $gte: start } : {}),
      ...(end ? { $lte: end } : {}),
    };
    return this.model.find(filter).sort({ performedAt: -1 }).lean();
  }

  async today() {
    const { start, end } = utcDayRange();
    return this.model.find({
      userId: this.user.userId,
      performedAt: { $gte: start, $lte: end },
    }).sort({ performedAt: 1 }).lean();
  }
}
