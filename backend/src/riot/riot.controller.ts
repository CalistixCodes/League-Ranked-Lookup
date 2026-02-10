import { Controller, Get, Param, Query } from '@nestjs/common';
import { RiotService } from './riot.service';

@Controller('riot')
export class RiotController {
  constructor(private readonly riotService: RiotService) {}

  @Get('solo-rank/:region/:summonerName')
  async getSoloRankBySummonerName(
    @Param('region') region: string,
    @Param('summonerName') summonerName: string,
    @Query('tagLine') tagLine?: string,
  ) {
    const tag = (tagLine ?? 'NA1').trim() || 'NA1';
    const summoner = await this.riotService.getSummonerByName(
      region,
      summonerName,
      tag,
    );

    console.log(summoner);
    const leagueEntries = await this.riotService.getLeagueEntries(
      region,
      summoner.puuid,
    );
    const soloQueue = leagueEntries.find(
      (entry: any) => entry.queueType === 'RANKED_SOLO_5x5',
    );

    return {
      summoner,
      soloQueue: soloQueue ?? null,
    };
  }
}
