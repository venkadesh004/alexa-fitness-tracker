
import { Injectable } from '@nestjs/common';
import { WorkoutsService } from '../workouts/workouts.service';
import { CardioService } from '../cardio/cardio.service';
import { GripService } from '../grip/grip.service';
import { MetricsService } from '../metrics/metrics.service';
import { ReportsService } from '../reports/reports.service';
import { FitnessPillar } from '../workouts/schemas/workout.schema';
import { CardioActivity } from '../cardio/schemas/cardio.schema';

interface AlexaSlot {
  value?: string;
}

interface AlexaRequest {
  type: string;
  intent?: {
    name: string;
    slots?: Record<string, AlexaSlot>;
  };
}

interface AlexaEnvelope {
  request: AlexaRequest;
}

@Injectable()
export class AlexaService {
  constructor(
    private readonly workouts: WorkoutsService,
    private readonly cardio: CardioService,
    private readonly grip: GripService,
    private readonly metrics: MetricsService,
    private readonly reports: ReportsService,
  ) {}

  private response(
    text: string,
    shouldEndSession = true,
    reprompt?: string,
  ) {
    return {
      version: '1.0',
      response: {
        outputSpeech: {
          type: 'PlainText',
          text,
        },
        ...(reprompt
          ? {
              reprompt: {
                outputSpeech: {
                  type: 'PlainText',
                  text: reprompt,
                },
              },
            }
          : {}),
        shouldEndSession,
      },
    };
  }

  private getSlot(
    request: AlexaRequest,
    slotName: string,
  ): string | undefined {
    return request.intent?.slots?.[slotName]?.value?.trim();
  }

  private getNumber(
    request: AlexaRequest,
    slotName: string,
  ): number | undefined {
    const value = this.getSlot(request, slotName);
    if (!value) return undefined;

    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : undefined;
  }

  async handleRequest(envelope: AlexaEnvelope) {
    const request = envelope.request;

    if (!request) {
      return this.response('I could not understand that request.');
    }

    if (request.type === 'LaunchRequest') {
      return this.response(
        'Welcome to Athena Fitness. You can log workouts, cardio, grip exercises, record your weight, or ask for your daily progress. What would you like to do?',
        false,
        'You can say, log 10 push-ups, or ask how did I do today?',
      );
    }

    if (request.type === 'SessionEndedRequest') {
      return this.response('Goodbye.');
    }

    if (request.type !== 'IntentRequest' || !request.intent) {
      return this.response(
        'I did not understand that. Please try again.',
        false,
      );
    }

    switch (request.intent.name) {
      case 'LogWorkoutIntent':
        return this.logWorkout(request);

      case 'LogCardioIntent':
        return this.logCardio(request);

      case 'LogGripIntent':
        return this.logGrip(request);

      case 'LogWeightIntent':
        return this.logWeight(request);

      case 'DailyReportIntent':
        return this.dailyReport();

      case 'WeeklyReportIntent':
        return this.weeklyReport();

      case 'AMAZON.HelpIntent':
        return this.response(
          'You can say, log 10 push-ups, log 20 minutes of walking, record my weight as 89 kilos, or ask how did I do today.',
          false,
          'What would you like to do?',
        );

      case 'AMAZON.StopIntent':
      case 'AMAZON.CancelIntent':
        return this.response('Goodbye. Keep up your fitness journey!');

      default:
        return this.response(
          'I do not support that action yet. You can ask for your daily report or log an exercise.',
          false,
        );
    }
  }

  private async logWorkout(request: AlexaRequest) {
    const exercise = this.getSlot(request, 'exercise');
    const repetitions = this.getNumber(request, 'repetitions');

    if (!exercise || !repetitions || repetitions < 1) {
      return this.response(
        'Please tell me the exercise and number of repetitions. For example, log 10 push-ups.',
        false,
        'Which exercise did you do, and how many repetitions?',
      );
    }

    const normalizedExercise = exercise.toLowerCase();

    let pillar = FitnessPillar.STRENGTH;

    if (
      normalizedExercise.includes('plank') ||
      normalizedExercise.includes('dead bug') ||
      normalizedExercise.includes('bird dog')
    ) {
      pillar = FitnessPillar.CORE;
    } else if (normalizedExercise.includes('grip')) {
      pillar = FitnessPillar.GRIP;
    } else if (
      normalizedExercise.includes('chin tuck') ||
      normalizedExercise.includes('wall angel')
    ) {
      pillar = FitnessPillar.POSTURE;
    } else if (
      normalizedExercise.includes('stretch') ||
      normalizedExercise.includes('mobility')
    ) {
      pillar = FitnessPillar.MOBILITY;
    }

    await this.workouts.create({
      exercise: normalizedExercise,
      pillar,
      sets: 1,
      repetitions,
    });

    return this.response(
      `Recorded ${repetitions} ${normalizedExercise}. Great work!`,
    );
  }

  private async logCardio(request: AlexaRequest) {
    const activity = this.getSlot(request, 'activity');
    const duration = this.getNumber(request, 'duration');

    if (!activity || !duration || duration < 1) {
      return this.response(
        'Please tell me the activity and duration. For example, log 20 minutes of walking.',
        false,
        'How many minutes did you exercise, and what activity did you do?',
      );
    }

    const normalizedActivity = activity.toLowerCase();

    const activityMap: Record<string, CardioActivity> = {
      walking: CardioActivity.WALKING,
      jogging: CardioActivity.RUNNING,
      running: CardioActivity.RUNNING,
      cycling: CardioActivity.CYCLING,
      swimming: CardioActivity.SWIMMING,
    };

    const mappedActivity = activityMap[normalizedActivity];

    if (!mappedActivity) {
      return this.response(
        'I currently support walking, jogging, cycling and swimming.',
        false,
      );
    }

    await this.cardio.create({
      activity: mappedActivity,
      durationMinutes: duration,
      intensity: 'easy',
    });

    return this.response(
      `Recorded ${duration} minutes of ${normalizedActivity}. Well done!`,
    );
  }

  private async logGrip(request: AlexaRequest) {
    const repetitions = this.getNumber(request, 'repetitions');
    const hand = (this.getSlot(request, 'hand') ?? 'both').toLowerCase();

    if (!repetitions || repetitions < 1) {
      return this.response(
        'Please tell me how many grip repetitions you completed.',
        false,
      );
    }

    if (!['left', 'right', 'both'].includes(hand)) {
      return this.response(
        'Please specify left hand, right hand, or both hands.',
        false,
      );
    }

    await this.grip.create({
      exercise: 'hand-gripper',
      hand: hand as 'left' | 'right' | 'both',
      sets: 1,
      repetitions,
    });

    return this.response(
      `Recorded ${repetitions} grip repetitions using ${hand} hand${hand === 'both' ? '' : ''}.`,
    );
  }

  private async logWeight(request: AlexaRequest) {
    const weight = this.getNumber(request, 'weight');

    if (!weight || weight < 20 || weight > 350) {
      return this.response(
        'Please provide a valid weight in kilograms.',
        false,
        'What is your current weight in kilograms?',
      );
    }

    const result = await this.metrics.createWeight({
      weightKg: weight,
    });

    return this.response(
      `Your weight has been recorded as ${result.weightKg} kilograms. Your calculated body mass index is ${result.bmi}.`,
    );
  }

  private async dailyReport() {
    const report = await this.reports.daily();
    const totals = report.totals;

    return this.response(
      `Here is your daily report. You logged ${totals.exerciseEntries} workout entries with ${totals.exerciseRepetitions} repetitions. You completed ${totals.cardioSessions} cardio sessions totalling ${totals.cardioMinutes} minutes. You also logged ${totals.gripRepetitions} grip repetitions.`,
    );
  }

  private async weeklyReport() {
    const report = await this.reports.weekly();
    const totals = report.totals;

    return this.response(
      `Here is your weekly report. You logged ${totals.exerciseEntries} workout entries with ${totals.exerciseRepetitions} repetitions. You completed ${totals.cardioSessions} cardio sessions totalling ${totals.cardioMinutes} minutes. You also logged ${totals.gripRepetitions} grip repetitions.`,
    );
  }
}
