use anchor_lang::prelude::*;
use anchor_spl::token::{self, Mint, Token, TokenAccount, Transfer};

declare_id!("PROGRAM_ID_PLACEHOLDER");

const PER_TOKEN_PRICE: u64 = 100_000_000; // 0.1 SOL in lamports
const DECIMALS: u32 = 9;

#[error_code]
pub enum ErrorCode {
    #[msg("Arithmetic overflow")]
    ArithmeticOverflow,
    #[msg("Invalid admin")]
    InvalidAdmin,
}

#[program]
pub mod solana_ico {
    use super::*;

    pub fn create_ico_at(ctx: Context<CreateIcoAt>, ico_amount: u64) -> Result<()> {
        msg!("Creating program AT to hold ICO token");

        // Convert token amount to include decimals for SPL transfer
        let raw_amount = ico_amount
            .checked_mul(10u64.pow(DECIMALS))
            .ok_or(ErrorCode::ArithmeticOverflow)?;

        // Transfer tokens from admin wallet to ICO vault (PDA token account)
        let cpi_ctx = CpiContext::new(
            ctx.accounts.token_program.to_account_info(),
            Transfer {
                from: ctx.accounts.admin_ata.to_account_info(),
                to: ctx.accounts.ico_ata.to_account_info(),
                authority: ctx.accounts.admin.to_account_info(),
            },
        );

        token::transfer(cpi_ctx, raw_amount)?;
        msg!("Transfer ICO token to program AT");

        // Initialize ICO state data
        let data = &mut ctx.accounts.ico_data;
        data.admin = ctx.accounts.admin.key();
        data.total_tokens = ico_amount;
        data.tokens_sold = 0;

        msg!("Initialized ICO data successfully");
        Ok(())
    }

    pub fn deposit_ico_token(ctx: Context<DepositIcoAt>, amount: u64) -> Result<()> {
        // Only admin can deposit tokens
        require!(
            ctx.accounts.data.admin == ctx.accounts.admin.key(),
            ErrorCode::InvalidAdmin
        );

        // Convert amount with decimals
        let raw_amount = amount
            .checked_mul(10u64.pow(DECIMALS))
            .ok_or(ErrorCode::ArithmeticOverflow)?;

        // Transfer tokens from admin to ICO vault
        let cpi_ctx = CpiContext::new(
            ctx.accounts.token_program.to_account_info(),
            Transfer {
                from: ctx.accounts.admin_ata.to_account_info(),
                to: ctx.accounts.ico_ata.to_account_info(),
                authority: ctx.accounts.admin.to_account_info(),
            },
        );

        token::transfer(cpi_ctx, raw_amount)?;
        msg!("Deposited additional ICO token");

        // Update total tokens in state
        let data = &mut ctx.accounts.data;
        data.total_tokens = data
            .total_tokens
            .checked_add(amount)
            .ok_or(ErrorCode::ArithmeticOverflow)?;

        Ok(())
    }

    pub fn buy_token(ctx: Context<BuyToken>, _bump: u8, token_amount: u64) -> Result<()> {
        // Convert token amount to include decimals for SPL transfer
        let total_amount = token_amount
            .checked_mul(10u64.pow(DECIMALS))
            .ok_or(ErrorCode::ArithmeticOverflow)?;

        // Calculate SOL cost
        let sol_amount = token_amount
            .checked_mul(PER_TOKEN_PRICE)
            .ok_or(ErrorCode::ArithmeticOverflow)?;

        // Transfer SOL from user to admin
        let transfer_ix = anchor_lang::solana_program::system_instruction::transfer(
            &ctx.accounts.user.key(),
            &ctx.accounts.admin.key(),
            sol_amount,
        );

        anchor_lang::solana_program::program::invoke(
            &transfer_ix,
            &[
                ctx.accounts.user.to_account_info(),
                ctx.accounts.admin.to_account_info(),
                ctx.accounts.system_program.to_account_info(),
            ],
        )?;
        msg!("Transfer SOL to admin");

        // Transfer tokens from ICO vault to user using PDA signer
        let token_key = ctx.accounts.ico_mint.key();
        let seeds = &[
            b"ico_mint".as_ref(),
            token_key.as_ref(),
            &[ctx.bumps.ico_ata_from_ico_program],
        ];
        let signer_seeds = &[&seeds[..]];

        let cpi_ctx = CpiContext::new_with_signer(
            ctx.accounts.token_program.to_account_info(),
            Transfer {
                from: ctx.accounts.ico_ata_from_ico_program.to_account_info(),
                to: ctx.accounts.user_ata.to_account_info(),
                authority: ctx.accounts.ico_ata_from_ico_program.to_account_info(),
            },
            signer_seeds,
        );

        token::transfer(cpi_ctx, total_amount)?;

        // Update state
        let data = &mut ctx.accounts.data;
        data.tokens_sold = data
            .tokens_sold
            .checked_add(token_amount)
            .ok_or(ErrorCode::ArithmeticOverflow)?;
        data.total_tokens = data
            .total_tokens
            .checked_sub(token_amount)
            .ok_or(ErrorCode::ArithmeticOverflow)?;

        msg!("Transfer token to buyer, quantity: {}", token_amount);
        Ok(())
    }
}

// ===== Account Structs =====

#[derive(Accounts)]
pub struct CreateIcoAt<'info> {
    /// ICO vault token account (PDA) to hold tokens for sale
    #[account(
        init,
        payer = admin,
        seeds = [b"ico_mint", ico_mint.key().as_ref()],
        bump,
        token::mint = ico_mint,
        token::authority = ico_ata,
    )]
    pub ico_ata: Account<'info, TokenAccount>,

    /// ICO state data account (PDA)
    #[account(
        init,
        payer = admin,
        space = 8 + 32 + 8 + 8,
        seeds = [b"ico_data"],
        bump,
    )]
    pub ico_data: Account<'info, IcoData>,

    /// The SPL token mint
    pub ico_mint: Account<'info, Mint>,

    /// Admin's token account (source of initial tokens)
    #[account(mut)]
    pub admin_ata: Account<'info, TokenAccount>,

    /// Admin who deploys and initializes the ICO
    #[account(mut)]
    pub admin: Signer<'info>,

    pub system_program: Program<'info, System>,
    pub token_program: Program<'info, Token>,
    pub rent: Sysvar<'info, Rent>,
}

#[derive(Accounts)]
pub struct DepositIcoAt<'info> {
    /// ICO vault token account (PDA)
    #[account(
        mut,
        seeds = [b"ico_mint", ico_mint.key().as_ref()],
        bump,
    )]
    pub ico_ata: Account<'info, TokenAccount>,

    /// ICO state data account (PDA)
    #[account(
        mut,
        seeds = [b"ico_data"],
        bump,
    )]
    pub data: Account<'info, IcoData>,

    /// The SPL token mint
    pub ico_mint: Account<'info, Mint>,

    /// Admin's token account (source of deposit tokens)
    #[account(mut)]
    pub admin_ata: Account<'info, TokenAccount>,

    /// Admin signer
    #[account(mut)]
    pub admin: Signer<'info>,

    pub token_program: Program<'info, Token>,
}

#[derive(Accounts)]
pub struct BuyToken<'info> {
    /// ICO vault token account (PDA) that holds tokens for sale
    #[account(
        mut,
        seeds = [b"ico_mint", ico_mint.key().as_ref()],
        bump,
    )]
    pub ico_ata_from_ico_program: Account<'info, TokenAccount>,

    /// The SPL token mint
    pub ico_mint: Account<'info, Mint>,

    /// ICO state data account (PDA)
    #[account(
        mut,
        seeds = [b"ico_data"],
        bump,
    )]
    pub data: Account<'info, IcoData>,

    /// User who is buying tokens
    #[account(mut)]
    pub user: Signer<'info>,

    /// CHECK: Admin account that receives SOL payment
    #[account(mut)]
    pub admin: AccountInfo<'info>,

    /// User's token account to receive purchased tokens
    #[account(mut)]
    pub user_ata: Account<'info, TokenAccount>,

    pub system_program: Program<'info, System>,
    pub token_program: Program<'info, Token>,
}

// ===== State =====

#[account]
pub struct IcoData {
    pub admin: Pubkey,
    pub total_tokens: u64,
    pub tokens_sold: u64,
}
