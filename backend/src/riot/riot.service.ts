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

    this.apiKey = raw
      .replace(/\s/g, '')
      .replace(/[\0-\x1f\x7f]/g, '')
      .trim();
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

  private readonly routingBaseUrl = 'https://{routing}.api.riotgames.com';

  private getPlatformUrl(region: string): string {
    return this.baseUrl.replace('{region}', region);
  }

  /**
   * Map platform (e.g. na1) to routing region for account-v1 API.
   * @see https://developer.riotgames.com/apis#account-v1/GET_getByRiotId
   */
  private getRoutingRegion(platform: string): string {
    const r = (platform || '').toLowerCase();
    if (['na1', 'br1', 'la1', 'la2'].includes(r)) return 'americas';
    if (['euw1', 'eun1', 'tr1', 'ru'].includes(r)) return 'europe';
    if (['kr', 'jp1'].includes(r)) return 'asia';
    if (['oc1', 'ph2', 'sg2', 'th2', 'tw2', 'vn2'].includes(r)) return 'sea';
    return 'americas';
  }

  private getRoutingUrl(routing: string): string {
    return this.routingBaseUrl.replace('{routing}', routing);
  }

  private async makeRequest<T>(url: string): Promise<T> {
    try {
      const response = await firstValueFrom(
        this.httpService.get<T>(url, {
          headers: this.getHeaders(),
        }),
      );
      return response.data;
    } catch (error: any) {
      if (error.response) {
        console.log(url, error.response.data);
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

  /**
   * Two-step flow: account-v1 by Riot ID (gameName + tagLine) -> puuid,
   * then summoner-v4 by-puuid for summoner data.
   * @see https://developer.riotgames.com/apis#account-v1/GET_getByRiotId
   * @see https://developer.riotgames.com/apis#summoner-v4/GET_getByPUUID
   */
  async getSummonerByName(
    region: string,
    gameName: string,
    tagLine: string,
  ): Promise<any> {
    const routing = this.getRoutingRegion(region);
    const accountUrl = `${this.getRoutingUrl(routing)}/riot/account/v1/accounts/by-riot-id/${encodeURIComponent(gameName)}/${encodeURIComponent(tagLine)}`;
    const account = await this.makeRequest<{ puuid: string }>(accountUrl);
    if (!account?.puuid) {
      throw new HttpException(
        'Account not found for the given Riot ID',
        HttpStatus.NOT_FOUND,
      );
    }
    const summonerUrl = `${this.getPlatformUrl(region)}/lol/summoner/v4/summoners/by-puuid/${account.puuid}`;
    return this.makeRequest(summonerUrl);
  }

  async getLeagueEntries(region: string, summonerId: string): Promise<any[]> {
    const url = `${this.getPlatformUrl(region)}/lol/league/v4/entries/by-puuid/${summonerId}`;
    return this.makeRequest<any[]>(url);
  }
}
