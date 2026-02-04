import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { ConfigService } from '@nestjs/config';

export enum Region {
  NA1 = 'na1',
  EUW1 = 'euw1',
  EUN1 = 'eun1',
  KR = 'kr',
  BR1 = 'br1',
  LA1 = 'la1',
  LA2 = 'la2',
  OC1 = 'oc1',
  TR1 = 'tr1',
  RU = 'ru',
  JP1 = 'jp1',
  PH2 = 'ph2',
  SG2 = 'sg2',
  TH2 = 'th2',
  TW2 = 'tw2',
  VN2 = 'vn2',
}

@Injectable()
export class RiotService {
  private readonly apiKey: string;
  private readonly baseUrl = 'https://{region}.api.riotgames.com';

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {
    const raw = this.configService.get<string>('RIOT_API_KEY') || '';
    this.apiKey = raw.replace(/\s/g, '').replace(/[\0-\x1f\x7f]/g, '').trim();
    if (!this.apiKey) {
      console.error(
        'ERROR: RIOT_API_KEY not found. Set it in backend/.env and RESTART the backend.',
      );
    } else if (this.apiKey.startsWith('RGAPI-') && this.apiKey.length === 42) {
      console.log(
        `Riot API Key loaded: ${this.apiKey.substring(0, 15)}... (length: ${this.apiKey.length})`,
      );
    }
  }

  private getHeaders() {
    return { 'X-Riot-Token': this.apiKey };
  }

  private getPlatformUrl(region: string): string {
    return this.baseUrl.replace('{region}', region);
  }

  private async makeRequest<T>(url: string): Promise<T> {
    try {
      const response = await firstValueFrom(
        this.httpService.get<T>(url, { headers: this.getHeaders() }),
      );
      return response.data;
    } catch (error: any) {
      if (error.response) {
        const riotMessage =
          error.response.data?.status?.message || error.response.data?.message;
        throw new HttpException(
          riotMessage || 'Riot API Error',
          error.response.status || HttpStatus.INTERNAL_SERVER_ERROR,
        );
      }
      throw new HttpException(
        'Failed to connect to Riot API',
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }
  }

  async getSummonerByName(region: string, summonerName: string): Promise<any> {
    const url = `${this.getPlatformUrl(region)}/lol/summoner/v4/summoners/by-name/${encodeURIComponent(summonerName)}`;
    return this.makeRequest(url);
  }

  async getLeagueEntries(region: string, summonerId: string): Promise<any[]> {
    const url = `${this.getPlatformUrl(region)}/lol/league/v4/entries/by-summoner/${summonerId}`;
    return this.makeRequest<any[]>(url);
  }
}
