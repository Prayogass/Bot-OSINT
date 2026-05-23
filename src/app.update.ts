import { Update, Ctx, Start, Command } from 'nestjs-telegraf';
import { Context } from 'telegraf';
import { OsintService } from './osint.service';

@Update()
export class AppUpdate {
  constructor(private readonly osintService: OsintService) {}

  @Start()
  async start(@Ctx() ctx: Context) {
    await ctx.reply('Halo! Sistem OSINT siap. Gunakan command: /cek <nomor_hp>');
  }

  @Command('cek')
  async checkNumber(@Ctx() ctx: Context) {
    const message = (ctx.message as any).text;
    const args = message.split(' ');
    

    if (args.length < 2) {
      return ctx.reply('⚠️ Parameter kurang! Format: /cek +62812xxxxxx');
    }

    const targetNumber = args[1];
    await ctx.reply('⏳ Melakukan reconnaissance data awal...');

    // Lempar data ke mesin pencari
    const report = await this.osintService.analyzeNumber(targetNumber);
    
    // Kirim hasil balik ke Telegram
    await ctx.reply(report);
  }


  @Command('ip')
  async checkIp(@Ctx() ctx: Context) {
    const message = (ctx.message as any).text;
    const args = message.split(' ');

    if (args.length < 2) {
      return ctx.reply('⚠️ Parameter kurang! Format: /ip <ip_address>');
    }

    const targetIp = args[1];
    await ctx.reply(`⏳ Melakukan IP tracking untuk target: ${targetIp}...`);

    // Karena axios itu asinkronus, kita pakai await
    const report = await this.osintService.trackIp(targetIp);
    
    await ctx.reply(report);
  }

  @Command('scan')
  async scanTarget(@Ctx() ctx: Context) {
    const message = (ctx.message as any).text;
    const args = message.split(' ');

    if (args.length < 2) {
      return ctx.reply('⚠️ Parameter kurang! Format: /scan <ip_address atau domain>');
    }

    const targetIp = args[1];
    await ctx.reply(`⏳ Memulai Nmap Fast Scan untuk target: ${targetIp}...\n(Ini mungkin memakan waktu beberapa detik)`);

    // Lempar ke fungsi Nmap
    const report = await this.osintService.scanPorts(targetIp);
    
    await ctx.reply(report);
  }


  @Command('whois')
  async checkWhoisDomain(@Ctx() ctx: Context) {
    const message = (ctx.message as any).text;
    const args = message.split(' ');

    if (args.length < 2) {
      return ctx.reply('⚠️ Parameter kurang! Format: /whois <nama_domain>\nContoh: /whois widyatama.ac.id');
    }

    const targetDomain = args[1];
    await ctx.reply(`⏳ Melakukan investigasi WHOIS untuk domain: ${targetDomain}...`);

    const report = await this.osintService.checkWhois(targetDomain);
    
    await ctx.reply(report);
  }

  @Command('trap')
  async generateTrap(@Ctx() ctx: any) {
    // ⚠️ PASTE LINK NGROK LU DI SINI ⚠️ (LINK PASTI BERUBAH RUBAH)
    const urlNgrok = 'https://9c819295fbe2ff.lhr.life'; 
    
    // Gabungin link ngrok sama URL jebakan NestJS kita
    const trapLink = `${urlNgrok}/v/lucu`;

    const message = `
🎣 **LINK JEBAKAN UDAH READY!**
========================
Kirim teks ini ke target lu:
"Bro, liat dah video ini kocak parah! 👉 ${trapLink}"
========================
*Server sedang memantau 24/7. Cek terminal VS Code lu untuk melihat IP target yang masuk.*
    `;

    return ctx.reply(message);
  }

}