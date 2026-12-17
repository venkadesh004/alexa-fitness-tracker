import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { UserContext } from '../common/user-context';
import { CreateWeightDto } from './dto/create-weight.dto';
import { BodyMetric, BodyMetricDocument } from './schemas/body-metric.schema';

@Injectable()
export class MetricsService {
  constructor(@InjectModel(BodyMetric.name) private readonly model: Model<BodyMetricDocument>, private readonly user: UserContext) {}

  async createWeight(dto: CreateWeightDto) {
    const heightCm = dto.heightCm ?? this.user.defaultHeightCm;
    const record = await this.model.create({
      ...dto,
      heightCm,
      userId: this.user.userId,
      measuredAt: dto.measuredAt ? new Date(dto.measuredAt) : new Date(),
    });
    const heightM = heightCm / 100;
    return {
      id: record._id,
      weightKg: record.weightKg,
      heightCm,
      bmi: Number((record.weightKg / (heightM * heightM)).toFixed(1)),
      measuredAt: record.measuredAt,
    };
  }

  async findAll() {
    const records = await this.model.find({ userId: this.user.userId }).sort({ measuredAt: -1 }).limit(100).lean();
    return records.map((r) => ({
      ...r,
      bmi: Number((r.weightKg / Math.pow(r.heightCm / 100, 2)).toFixed(1)),
    }));
  }

  async latest() {
    const r = await this.model.findOne({ userId: this.user.userId }).sort({ measuredAt: -1 }).lean();
    if (!r) return null;
    return { ...r, bmi: Number((r.weightKg / Math.pow(r.heightCm / 100, 2)).toFixed(1)) };
  }
}
