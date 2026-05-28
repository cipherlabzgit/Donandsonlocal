# OpenSky HRM API — build from Backend/
FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS base
WORKDIR /app
ENV ASPNETCORE_URLS=http://+:8080
EXPOSE 8080

FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src
COPY ["OpenSkyHRM.Api/OpenSkyHRM.Api.csproj", "OpenSkyHRM.Api/"]
COPY ["OpenSkyHRM.Application/OpenSkyHRM.Application.csproj", "OpenSkyHRM.Application/"]
COPY ["OpenSkyHRM.Persistence/OpenSkyHRM.Persistence.csproj", "OpenSkyHRM.Persistence/"]
COPY ["OpenSkyHRM.Domain/OpenSkyHRM.Domain.csproj", "OpenSkyHRM.Domain/"]
RUN dotnet restore "OpenSkyHRM.Api/OpenSkyHRM.Api.csproj"
COPY . .
WORKDIR /src/OpenSkyHRM.Api
RUN dotnet build -c Release -o /app/build

FROM build AS publish
RUN dotnet publish -c Release -o /app/publish /p:UseAppHost=false

FROM base AS final
WORKDIR /app
RUN apt-get update \
    && apt-get install -y --no-install-recommends curl \
    && rm -rf /var/lib/apt/lists/*
COPY --from=publish /app/publish .
HEALTHCHECK --interval=30s --timeout=10s --start-period=90s --retries=3 \
    CMD curl -f http://localhost:8080/health || exit 1
ENTRYPOINT ["dotnet", "OpenSkyHRM.Api.dll"]
