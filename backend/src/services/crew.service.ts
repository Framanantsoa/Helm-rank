import { format, isValid } from 'date-fns';
import { prisma } from '../../prisma/db';
import { AppError } from '../utils/api-response';
import type { CrewResult } from '../types/crew';
import { PaginatedResult, PaginationQuery } from '../types/pagination';

export function formatRaceDuration(ms: number | null | undefined): string | null {
    if(ms == null || Number.isNaN(ms) || ms < 0) {
        return null;
    }

    const totalTenths = Math.floor(ms / 100);
    const tenths = totalTenths % 10;
    const totalSeconds = Math.floor(totalTenths / 10);

    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    const pad2 = (value: number) => String(value).padStart(2, '0');

    return hours > 0
        ? `${hours}:${pad2(minutes)}:${pad2(seconds)}.${tenths}`
        : `${pad2(minutes)}:${pad2(seconds)}.${tenths}`;
}

export function formatIsoDateSafe(dateValue: Date | string | null | undefined): string | null {
    if(!dateValue) return null;
    const parsed = dateValue instanceof Date ? dateValue : new Date(dateValue);
    if(!isValid(parsed)) return null;
    return format(parsed, 'yyyy-MM-dd HH:mm');
}


export class CrewService
{
    async findPaginated(query: PaginationQuery = {}): Promise<PaginatedResult<CrewResult>> {
        const page = Math.max(1, Number(query.page) || 1);
        const limit = Math.min(100, Math.max(1, Number(query.limit) || 10));
        const skip = (page - 1) * limit;
        const trimmedSearch = query.search?.trim();

        if(trimmedSearch && trimmedSearch.length > 100) {
            throw new AppError('Search query is too long', 400);
        }

        const where = trimmedSearch
        ? {
            OR: [
                { name: { contains: trimmedSearch } },
                { skipper: { name: { contains: trimmedSearch } } },
                { skipper: { club: { name: { contains: trimmedSearch } } } },
                { ships: { some: { name: { contains: trimmedSearch } } } },
            ],
            }
        : undefined;

        const [equipages, totalItems] = await prisma.$transaction([
            prisma.equipage.findMany({
                where, skip, take: limit,
                orderBy: { id: 'asc' },
                include: {
                    skipper: {
                        include: {
                            gender: true, club: true,
                        },
                    },
                    ships: {
                        orderBy: { id: 'asc' },
                        include: {
                            category: true,
                            rankings: {
                                select: { finishPosition: true, },
                            },
                        },
                    },
                    _count: {
                        select: {
                            equipMembers: true,
                        },
                    },
                },
            }),
            prisma.equipage.count({ where }),
        ]);

        const data: CrewResult[] = equipages.map((equipage) => {
            const primaryShip = equipage.ships[0];

            const positions = equipage.ships
                .flatMap((ship) => ship.rankings)
                .map((ranking) => ranking.finishPosition)
                .filter((pos): pos is number => pos !== null);

            const avgPosition =
                positions.length > 0
                ? Number(
                    (positions.reduce((sum, pos) => sum + pos, 0) / positions.length)
                     .toFixed(1),
                    )
                : null;

            return {
                clubId: equipage.skipper.club?.id ?? '--',
                clubName: equipage.skipper.club?.name ?? 'Independent',
                skipperName: equipage.skipper.name,
                skipperGender: equipage.skipper.gender.name,
                shipName: primaryShip?.name ?? 'Unassigned',
                shipCategory: primaryShip?.category.name ?? 'Uncategorized',
                membershipCount: equipage._count.equipMembers,
                avgPosition,
            };
        });

        const totalPages = Math.max(1, Math.ceil(totalItems / limit));

        return {
            data,
            pagination: {
                page,
                limit,
                totalItems,
                totalPages,
                hasNextPage: page < totalPages,
                hasPrevPage: page > 1,
            },
        };
    }
}
