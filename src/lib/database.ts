/**
 * Database Service Layer
 * 
 * Provides upsert operations with deduplication for:
 * - Companies (by domain)
 * - Leads (by email)
 * - Lead Sources (multi-source tracking)
 */

import { PrismaClient } from '../../generated/prisma/client';

// Singleton Prisma client
let prisma: PrismaClient | null = null;

export function getPrismaClient(): PrismaClient {
    if (!prisma) {
        prisma = new PrismaClient({
            datasource: { url: process.env.DATABASE_URL }
        } as any) as PrismaClient;
    }
    return prisma;
}

// =========================================
// COMPANY OPERATIONS
// =========================================

interface UpsertCompanyInput {
    domain: string;
    name: string;
    employeeCount?: number;
    industry?: string;
    linkedinUrl?: string;
    fundingStage?: string;
}

export async function upsertCompany(input: UpsertCompanyInput): Promise<{ id: string; isNew: boolean }> {
    const db = getPrismaClient();

    const existing = await db.company.findUnique({
        where: { domain: input.domain }
    });

    if (existing) {
        await db.company.update({
            where: { domain: input.domain },
            data: {
                name: input.name,
                employee_count: input.employeeCount ?? existing.employee_count,
                industry: input.industry ?? existing.industry,
                linkedin_url: input.linkedinUrl ?? existing.linkedin_url,
                funding_stage: input.fundingStage ?? existing.funding_stage,
            }
        });
        return { id: existing.id, isNew: false };
    }

    const company = await db.company.create({
        data: {
            domain: input.domain,
            name: input.name,
            employee_count: input.employeeCount,
            industry: input.industry,
            linkedin_url: input.linkedinUrl,
            funding_stage: input.fundingStage,
        }
    });

    return { id: company.id, isNew: true };
}

// =========================================
// LEAD OPERATIONS
// =========================================

interface UpsertLeadInput {
    companyId: string;
    email?: string;
    linkedinUrl?: string;
    firstName: string;
    lastName: string;
    title: string;
    seniority?: string;
}

export async function upsertLead(input: UpsertLeadInput): Promise<{ id: string; isNew: boolean }> {
    const db = getPrismaClient();

    if (input.email) {
        const existing = await db.lead.findUnique({
            where: { email: input.email }
        });

        if (existing) {
            await db.lead.update({
                where: { email: input.email },
                data: {
                    first_name: input.firstName,
                    last_name: input.lastName,
                    title: input.title,
                    seniority: input.seniority ?? existing.seniority,
                    linkedin_url: input.linkedinUrl ?? existing.linkedin_url,
                }
            });
            return { id: existing.id, isNew: false };
        }
    }

    const lead = await db.lead.create({
        data: {
            company_id: input.companyId,
            email: input.email,
            linkedin_url: input.linkedinUrl,
            first_name: input.firstName,
            last_name: input.lastName,
            title: input.title,
            seniority: input.seniority,
        }
    });

    return { id: lead.id, isNew: true };
}

// =========================================
// LEAD SOURCE TRACKING
// =========================================

interface AddLeadSourceInput {
    leadId: string;
    workflowName: string;
    sourceUrl?: string;
    sourceType: string;
    confidence: number;
    metadata?: Record<string, any>;
}

export async function addLeadSource(input: AddLeadSourceInput): Promise<{ id: string; isNew: boolean }> {
    const db = getPrismaClient();

    const existing = await db.leadSource.findFirst({
        where: {
            lead_id: input.leadId,
            workflow_name: input.workflowName,
            source_url: input.sourceUrl,
        }
    });

    if (existing) {
        if (input.confidence > existing.confidence) {
            await db.leadSource.update({
                where: { id: existing.id },
                data: { confidence: input.confidence }
            });
        }
        return { id: existing.id, isNew: false };
    }

    const source = await db.leadSource.create({
        data: {
            lead_id: input.leadId,
            workflow_name: input.workflowName,
            source_url: input.sourceUrl,
            source_type: input.sourceType,
            confidence: input.confidence,
            metadata: input.metadata,
        }
    });

    return { id: source.id, isNew: true };
}

// =========================================
// CLEANUP
// =========================================

export async function disconnectDatabase(): Promise<void> {
    if (prisma) {
        await prisma.$disconnect();
        prisma = null;
    }
}
