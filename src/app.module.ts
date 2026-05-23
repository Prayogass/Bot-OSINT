import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TelegrafModule } from 'nestjs-telegraf';
import { AppUpdate } from './app.update';
import { OsintService } from './osint.service';

// 1. IMPORT CONTROLLER JEBAKAN LU DI SINI BROW!
import { TrapController } from './trap.controller'; 

@Module({
  imports: [
    // 1. Inisialisasi ConfigModule biar NestJS bisa baca .env
    ConfigModule.forRoot({
      isGlobal: true, 
    }),
    
    // 2. Load Telegraf secara Async pakai ConfigService
    TelegrafModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        token: configService.get<string>('TELEGRAM_BOT_TOKEN')!,
      }),
    }),
  ],
  
  controllers: [TrapController], 
  
  providers: [AppUpdate, OsintService],
})
export class AppModule {}