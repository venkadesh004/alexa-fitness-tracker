import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { UserContext } from '../common/user-context';
import { parseDateRange } from '../common/date-range';
import { CreateGripDto } from './dto/create-grip.dto';
import { Grip, GripDocument } from './schemas/grip.schema';

@Injectable()
export class GripService {
  constructor(@InjectModel(Grip.name) private readonly model: Model<GripDocument>, private readonly user: UserContext) {}

  async create(dto: CreateGripDto) {
    const record = await this.model.create({
      ...dto,
      exercise: dto.exercise ?? 'hand-gripper',
      userId: this.user.userId,
      performedAt: dto.performedAt ? new Date(dto.performedAt) : new Date(),
    });
    return { id: record._id, exercise: record.exercise, hand: record.hand, sets: record.sets, repetitions: record.repetitions, totalRepetitions: record.sets * record.repetitions };
  }

  async findAll(from?: string, to?: string) {
    const { start, end } = parseDateRange(from, to);
    const filter: Record<string, any> = { userId: this.user.userId };
    if (start || end) filter.performedAt = { ...(start ? { $gte: start } : {}), ...(end ? { $lte: end } : {}) };
    return this.model.find(filter).sort({ performedAt: -1 }).lean();
  }
}
